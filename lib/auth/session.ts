import "server-only"

import { cookies, headers } from "next/headers"
import { redirect } from "next/navigation"
import { cache } from "react"

import { auth } from "@/lib/auth"
import { authRedirectPath } from "@/lib/auth/redirects"

/**
 * The current session, or null. Cached per request, so layouts, pages and
 * server actions can all call it without extra database queries.
 *
 * Better Auth keeps a copy of the user in a cookie. After a server action
 * changes it, Next renders the page in the same request, where headers() still
 * has the old cookie but cookies() has the new one. Without this, a new name
 * or photo wouldn't show until the next page load.
 */
export const getSession = cache(async () => {
  const [requestHeaders, cookieStore] = await Promise.all([
    headers(),
    cookies(),
  ])
  const current = new Headers(requestHeaders)
  current.set("cookie", cookieStore.toString())
  return auth.api.getSession({ headers: current })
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
