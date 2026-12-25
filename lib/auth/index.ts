import "server-only"

import { betterAuth } from "better-auth"
import { APIError } from "better-auth/api"
import { prismaAdapter } from "better-auth/adapters/prisma"
import { nextCookies } from "better-auth/next-js"
import { organization } from "better-auth/plugins/organization"
import { after } from "next/server"

import { siteConfig } from "@/config/site"
import { endOrganizationBilling } from "@/lib/billing/customer"
import { db } from "@/lib/db"
import { INVITATION_DAYS } from "@/lib/organization-roles"
import { deleteOrganizationFiles, deleteUserAvatars } from "@/lib/storage"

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

export type SocialProviderId = "google" | "github"

/** Providers with credentials set, i.e. the ones people can sign in or link with. */
export const enabledSocialProviders: SocialProviderId[] = [
  ...(google ? (["google"] as const) : []),
  ...(github ? (["github"] as const) : []),
]

/**
 * Before an account is deleted: removes the organizations only this user
 * belongs to (members, invitations and documents cascade; their files are
 * deleted first). Refuses if they're the last
 * owner of an organization others still use, so it isn't left ownerless.
 */
async function deleteOrganizationsOwnedBy(userId: string) {
  const ownerships = await db.member.findMany({
    where: { userId, role: "owner" },
    select: {
      organization: {
        select: {
          id: true,
          name: true,
          members: {
            where: { userId: { not: userId } },
            select: { role: true },
          },
        },
      },
    },
  })

  const soleMember: string[] = []
  for (const { organization } of ownerships) {
    if (organization.members.length === 0) {
      soleMember.push(organization.id)
    } else if (!organization.members.some((m) => m.role === "owner")) {
      throw new APIError("BAD_REQUEST", {
        message: `Make someone else an owner of ${organization.name} before deleting your account.`,
      })
    }
  }

  if (soleMember.length > 0) {
    // If storage fails, this throws and the account stays, so no file is left
    // behind without a record of it.
    // Subscriptions end first, for the same reason: nobody pays for nothing.
    for (const id of soleMember) await endOrganizationBilling(id)
    for (const id of soleMember) await deleteOrganizationFiles(id)
    await db.organization.deleteMany({ where: { id: { in: soleMember } } })
  }
}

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

  user: {
    deleteUser: {
      // Users can delete their own account from Settings → Danger zone. With
      // no passwords, Better Auth asks for a "fresh" session instead: signed
      // in within the last day (session.freshAge).
      enabled: true,
      beforeDelete: async (user) => {
        await deleteOrganizationsOwnedBy(user.id)
        await deleteUserAvatars(user.id)
      },
    },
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

  databaseHooks: {
    session: {
      create: {
        // New sessions start in the user's first organization, so returning
        // users land straight in their workspace. Users without one are sent
        // to /onboarding by the dashboard layout.
        before: async (session) => {
          const membership = await db.member.findFirst({
            where: { userId: session.userId },
            orderBy: { createdAt: "asc" },
            select: { organizationId: true },
          })
          return {
            data: {
              ...session,
              activeOrganizationId: membership?.organizationId ?? null,
            },
          }
        },
      },
    },
  },

  plugins: [
    // Workspaces: every user belongs to at least one organization, created
    // at /onboarding. The creator becomes its "owner".
    organization({
      invitationExpiresIn: INVITATION_DAYS * 24 * 60 * 60,
      // Inviting the same address again replaces the old link.
      cancelPendingInvitationsOnReInvite: true,
      // The link alone isn't enough: accepting needs the invited, verified email.
      requireEmailVerificationOnInvitation: true,
      organizationHooks: {
        // Rows cascade in the database; files and the subscription don't.
        beforeDeleteOrganization: async ({ organization }) => {
          await endOrganizationBilling(organization.id)
          await deleteOrganizationFiles(organization.id)
        },
      },
    }),
    // Lets server actions and server components set auth cookies. Keep last.
    nextCookies(),
  ],
})

export type Session = typeof auth.$Infer.Session
