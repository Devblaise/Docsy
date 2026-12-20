import "server-only"

import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { cache } from "react"

import { auth } from "@/lib/auth"
import { authRedirectPath } from "@/lib/auth/redirects"

/**
 * The current session, or null. Cached per request, so layouts, pages and
 * server actions can all call it without extra database queries.
 */
export const getSession = cache(async () => {
  return auth.api.getSession({ headers: await headers() })
})

/**
 * Data access layer guard: returns the session or sends the visitor to sign
 * in. Call it in every protected page and server action; the proxy check is
 * only a fast first filter.
 */
export async function requireSession(returnTo: string) {
  const session = await getSession()
  if (!session) {
    redirect(
      authRedirectPath("sign-in", {
        next: returnTo,
        notice: "session-required",
      })
    )
  }
  return session
}
