import type { Metadata } from "next"

import { DangerZoneCard } from "@/components/dashboard/settings/danger-zone/danger-zone-card"
import { dashboardPaths } from "@/config/dashboard"
import {
  canManageOrganization,
  requireOrganization,
} from "@/lib/auth/organization"
import { countChats } from "@/lib/chat/queries"
import { countDocuments } from "@/lib/documents/queries"

export const metadata: Metadata = {
  title: "Danger zone",
  robots: { index: false, follow: false },
}

export default async function DangerZoneSettingsPage() {
  const { user, organization } = await requireOrganization(
    dashboardPaths.dangerZone
  )

  const [documentCount, chatCount] = await Promise.all([
    countDocuments(organization.id),
    countChats({ userId: user.id, organizationId: organization.id }),
  ])

  return (
    <DangerZoneCard
      email={user.email}
      canClearLibrary={canManageOrganization(organization.role)}
      documentCount={documentCount}
      chatCount={chatCount}
    />
  )
}
