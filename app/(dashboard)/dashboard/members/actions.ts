"use server"

import { APIError } from "better-auth/api"
import { revalidatePath } from "next/cache"
import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { dashboardPaths } from "@/config/dashboard"
import { auth } from "@/lib/auth"
import {
  canManageOrganization,
  requireOrganization,
} from "@/lib/auth/organization"
import { DEFAULT_SIGNED_IN_PATH } from "@/lib/auth/redirects"
import { requireSession } from "@/lib/auth/session"
import {
  assignableRoles,
  type OrganizationRole,
} from "@/lib/organization-roles"

export type MemberActionResult = { error?: string }
export type InviteState = {
  error?: string
  invitation?: { id: string; email: string }
}

const FALLBACK = "Something went wrong. Please try again."
const NOT_ALLOWED = "You don't have permission to do that."

const messages: Record<string, string> = {
  INVALID_EMAIL: "Enter a valid email address.",
  USER_IS_ALREADY_A_MEMBER_OF_THIS_ORGANIZATION:
    "They're already a member of this organization.",
  YOU_CANNOT_LEAVE_THE_ORGANIZATION_AS_THE_ONLY_OWNER:
    "An organization needs at least one owner.",
  YOU_CANNOT_LEAVE_THE_ORGANIZATION_WITHOUT_AN_OWNER:
    "An organization needs at least one owner.",
  MEMBER_NOT_FOUND: "They're no longer a member. Refresh the page.",
  INVITATION_NOT_FOUND: "That invitation no longer exists. Refresh the page.",
  INVITATION_LIMIT_REACHED: "Too many open invitations. Cancel some first.",
}

function errorMessage(error: unknown, action: string) {
  if (error instanceof APIError) {
    const known = messages[error.body?.code ?? ""]
    if (known) return known
    if (error.status === "FORBIDDEN" || error.status === "UNAUTHORIZED") {
      return NOT_ALLOWED
    }
  }
  console.error(`[members] couldn't ${action}`, error)
  return FALLBACK
}

/**
 * Creates an invitation to the active organization. Docsy sends no email, so
 * the inviter shares the link; it only works for the invited address.
 */
export async function inviteMember(
  _previous: InviteState,
  formData: FormData
): Promise<InviteState> {
  const { organization } = await requireOrganization(dashboardPaths.members)
  const email = String(formData.get("email") ?? "").trim()
  const role = String(formData.get("role") ?? "") as OrganizationRole
  if (!assignableRoles(organization.role).includes(role)) {
    return { error: NOT_ALLOWED }
  }

  try {
    const invitation = await auth.api.createInvitation({
      body: { email, role, organizationId: organization.id },
      headers: await headers(),
    })
    revalidatePath(dashboardPaths.members)
    return { invitation: { id: invitation.id, email: invitation.email } }
  } catch (error) {
    return { error: errorMessage(error, "invite member") }
  }
}

/** Better Auth stops admins from touching owners. */
export async function changeMemberRole(
  memberId: string,
  role: OrganizationRole
): Promise<MemberActionResult> {
  const { organization } = await requireOrganization(dashboardPaths.members)
  if (!assignableRoles(organization.role).includes(role)) {
    return { error: NOT_ALLOWED }
  }

  try {
    await auth.api.updateMemberRole({
      body: { memberId, role, organizationId: organization.id },
      headers: await headers(),
    })
  } catch (error) {
    return { error: errorMessage(error, "change role") }
  }
  revalidatePath(dashboardPaths.members)
  return {}
}

/** Access ends on their next request: membership is checked in the database. */
export async function removeMember(
  memberId: string
): Promise<MemberActionResult> {
  const { organization } = await requireOrganization(dashboardPaths.members)
  if (!canManageOrganization(organization.role)) return { error: NOT_ALLOWED }

  try {
    await auth.api.removeMember({
      body: { memberIdOrEmail: memberId, organizationId: organization.id },
      headers: await headers(),
    })
  } catch (error) {
    return { error: errorMessage(error, "remove member") }
  }
  revalidatePath(dashboardPaths.members)
  return {}
}

/** Better Auth checks the caller's role in the invitation's organization. */
export async function cancelInvitation(
  invitationId: string
): Promise<MemberActionResult> {
  await requireOrganization(dashboardPaths.members)
  try {
    await auth.api.cancelInvitation({
      body: { invitationId },
      headers: await headers(),
    })
  } catch (error) {
    return { error: errorMessage(error, "cancel invitation") }
  }
  revalidatePath(dashboardPaths.members)
  return {}
}

/** Moves to another organization the user belongs to (checked by Better Auth). */
export async function switchOrganization(organizationId: string) {
  await requireSession(DEFAULT_SIGNED_IN_PATH)
  await auth.api.setActiveOrganization({
    body: { organizationId },
    headers: await headers(),
  })
  revalidatePath(dashboardPaths.home, "layout")
  redirect(DEFAULT_SIGNED_IN_PATH)
}
