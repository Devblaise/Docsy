import "server-only"

import { randomBytes } from "node:crypto"
import { redirect } from "next/navigation"
import { cache } from "react"

import { ONBOARDING_PATH } from "@/lib/auth/redirects"
import { requireSession } from "@/lib/auth/session"
import { db } from "@/lib/db"

export { canManageOrganization } from "@/lib/organization-roles"

export type ActiveOrganization = {
  id: string
  name: string
  slug: string
  /** "owner" for the creator; Better Auth's other built-ins are "admin" and "member". */
  role: string
}

/**
 * The organization the user is working in. Prefers the session's active one,
 * but checks membership in the database rather than trusting it: the session
 * cookie cache can be minutes old, and the user may have since been removed.
 * Falls back to their oldest membership. Null when they belong to none.
 */
export const getActiveOrganization = cache(
  async (
    userId: string,
    activeOrganizationId?: string | null
  ): Promise<ActiveOrganization | null> => {
    const select = {
      role: true,
      organization: { select: { id: true, name: true, slug: true } },
    } as const

    const membership =
      (activeOrganizationId
        ? await db.member.findFirst({
            where: { userId, organizationId: activeOrganizationId },
            select,
          })
        : null) ??
      (await db.member.findFirst({
        where: { userId },
        orderBy: { createdAt: "asc" },
        select,
      }))

    if (!membership) return null
    return { ...membership.organization, role: membership.role }
  }
)

/** Every organization the user belongs to, oldest first, for the sidebar switcher. */
export async function getUserOrganizations(userId: string) {
  const memberships = await db.member.findMany({
    where: { userId },
    orderBy: { createdAt: "asc" },
    select: { organization: { select: { id: true, name: true } } },
  })
  return memberships.map((m) => m.organization)
}

/**
 * Guard for workspace pages: the session plus its organization. Signed-out
 * visitors go to sign in; users without an organization go to onboarding.
 */
export async function requireOrganization(returnTo: string) {
  const session = await requireSession(returnTo)
  const organization = await getActiveOrganization(
    session.user.id,
    session.session.activeOrganizationId
  )
  if (!organization) redirect(ONBOARDING_PATH)
  return { ...session, organization }
}

/** "Meridian Capital" → "meridian-capital-k3x9q2": readable, and unique enough to skip a lookup. */
export function createOrganizationSlug(name: string) {
  const base = name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
    .replace(/-+$/, "")
  const suffix = randomBytes(4).readUInt32BE().toString(36).slice(0, 6)
  return base ? `${base}-${suffix}` : `org-${suffix}`
}
