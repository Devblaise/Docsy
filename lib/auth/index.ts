import "server-only"

import { betterAuth } from "better-auth"
import { prismaAdapter } from "better-auth/adapters/prisma"
import { nextCookies } from "better-auth/next-js"
import { after } from "next/server"

import { siteConfig } from "@/config/site"
import { db } from "@/lib/db"

/** Reads a provider's OAuth credentials; it's enabled only when both are set. */
function provider(id: "GOOGLE" | "GITHUB") {
  const clientId = process.env[`${id}_CLIENT_ID`]
  const clientSecret = process.env[`${id}_CLIENT_SECRET`]
  if (!clientId || !clientSecret) {
    console.warn(
      `[auth] ${id}_CLIENT_ID / ${id}_CLIENT_SECRET not set: ${id.toLowerCase()} sign-in is off`
    )
    return undefined
  }
  return { clientId, clientSecret }
}

const google = provider("GOOGLE")
const github = provider("GITHUB")

// Sign-in is Google and GitHub only: no passwords to store, reset or leak,
// and both providers verify email addresses.
// BETTER_AUTH_SECRET and BETTER_AUTH_URL are read from the environment.
export const auth = betterAuth({
  appName: siteConfig.name,
  database: prismaAdapter(db, { provider: "postgresql" }),

  socialProviders: {
    // select_account lets people pick which Google account to use instead
    // of being signed in silently with whichever one is active.
    ...(google && { google: { ...google, prompt: "select_account" as const } }),
    ...(github && { github }),
  },

  account: {
    accountLinking: {
      enabled: true,
      // Only link providers that verify email ownership.
      trustedProviders: ["google", "github"],
    },
    // Provider access/refresh tokens are stored in the account table:
    // encrypt them (AES-256-GCM) so a database leak doesn't expose them.
    encryptOAuthTokens: true,
  },

  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // extend the session once a day while in use
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60, // re-check the database at most every 5 minutes
    },
  },

  // On by default in production only, so local testing isn't throttled.
  // Better Auth's built-in rule already limits /sign-in/* to 3 requests per
  // 10 seconds per IP.
  rateLimit: {
    // In-memory limits reset on every serverless cold start; the database survives.
    storage: "database",
  },

  advanced: {
    // Rate limits are per client IP. On Vercel, x-vercel-forwarded-for is the
    // visitor's IP and can't be overwritten by a proxy in front; without a
    // trusted IP, Better Auth falls back to one bucket shared by everyone.
    ipAddress: {
      ipAddressHeaders: ["x-vercel-forwarded-for", "x-forwarded-for"],
    },
    // Lets Better Auth finish non-critical work after the response is sent.
    backgroundTasks: { handler: (promise) => after(promise) },
  },

  // Lets server actions and server components set auth cookies. Keep last.
  plugins: [nextCookies()],
})

export type Session = typeof auth.$Infer.Session
