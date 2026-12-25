// Organization roles and rules, shared by server code and the members page.
// Better Auth enforces them again on every change.

export type OrganizationRole = "owner" | "admin" | "member"

export const organizationRoles: Record<
  OrganizationRole,
  { label: string; description: string }
> = {
  owner: { label: "Owner", description: "Full control, including owners" },
  admin: { label: "Admin", description: "Manages members and the library" },
  member: { label: "Member", description: "Uses the shared workspace" },
}

/** How long an invite link works. */
export const INVITATION_DAYS = 7

/** Owners and admins can rename the organization and manage its members. */
export function canManageOrganization(role: string) {
  return role === "owner" || role === "admin"
}

/** Only owners can make someone an owner. */
export function assignableRoles(role: string): OrganizationRole[] {
  if (role === "owner") return ["member", "admin", "owner"]
  if (role === "admin") return ["member", "admin"]
  return []
}

export function roleLabel(role: string) {
  return organizationRoles[role as OrganizationRole]?.label ?? role
}

export function invitePath(invitationId: string) {
  return `/invite/${invitationId}`
}
