import "server-only"

import { headers } from "next/headers"
import { notFound, redirect } from "next/navigation"
import { cache } from "react"

import { auth } from "@/lib/auth"
import { authRedirectPath } from "@/lib/auth/redirects"
import { db } from "@/lib/db"

/** Whether a user is Docsy staff. For showing links; pages use requireStaff(). */
export const isStaffUser = cache(async (userId: string) => {
  const staff = await db.staff.findUnique({
    where: { userId },
    select: { userId: true },
  })
  return staff !== null
})

/**
 * The signed-in user if they're Docsy staff. Reads the session and the staff
 * table from the database, skipping the session cookie cache, so signing out
 * or losing staff access applies immediately.
 */
const getStaffSession = cache(async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
    query: { disableCookieCache: true },
  })
  if (!session) return { session: null, isStaff: false }

  return { session, isStaff: await isStaffUser(session.user.id) }
})

/**
 * Guard for the staff console. Call it in every page and server action under
 * /admin, not only the layout. Organization roles never count here. Everyone
 * else gets a 404, which doesn't confirm that the page exists.
 */
export async function requireStaff(returnTo: string) {
  const { session, isStaff } = await getStaffSession()
  if (!session) {
    redirect(
      authRedirectPath("sign-in", {
        next: returnTo,
        notice: "session-required",
      })
    )
  }
  if (!isStaff) notFound()
  return session
}
