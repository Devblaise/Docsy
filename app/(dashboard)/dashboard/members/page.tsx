import type { Metadata } from "next"

import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { InviteMemberDialog } from "@/components/dashboard/members/invite-member-dialog"
import { MemberList } from "@/components/dashboard/members/member-list"
import { PendingInvitations } from "@/components/dashboard/members/pending-invitations"
import { dashboardPaths } from "@/config/dashboard"
import {
  canManageOrganization,
  requireOrganization,
} from "@/lib/auth/organization"
import { db } from "@/lib/db"
import { assignableRoles } from "@/lib/organization-roles"

export const metadata: Metadata = {
  title: "Members",
  robots: { index: false, follow: false },
}

/** The organization's own people. Everyone can look; owners and admins manage. */
export default async function MembersPage() {
  const { user, organization } = await requireOrganization(
    dashboardPaths.members
  )
  const canManage = canManageOrganization(organization.role)

  const [members, invitations] = await Promise.all([
    db.member.findMany({
      where: { organizationId: organization.id },
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        userId: true,
        role: true,
        user: { select: { name: true, email: true, image: true } },
      },
    }),
    // Invite links let people in, so members don't see them.
    canManage
      ? db.invitation.findMany({
          where: {
            organizationId: organization.id,
            status: "pending",
            expiresAt: { gt: new Date() },
          },
          orderBy: { createdAt: "desc" },
          select: { id: true, email: true, role: true, expiresAt: true },
        })
      : [],
  ])

  return (
    <>
      <DashboardHeader title="Members" user={user} />
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-4 py-10 sm:px-6 lg:py-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-2">
            <h2 className="text-3xl font-semibold tracking-tight">Members</h2>
            <p className="text-muted-foreground">
              {members.length} {members.length === 1 ? "person" : "people"} in{" "}
              {organization.name}
            </p>
          </div>
          {canManage ? (
            <InviteMemberDialog roles={assignableRoles(organization.role)} />
          ) : null}
        </div>

        <MemberList
          members={members}
          currentUserId={user.id}
          viewerRole={organization.role}
        />
        {invitations.length > 0 ? (
          <PendingInvitations invitations={invitations} />
        ) : null}
      </div>
    </>
  )
}
