import type { Metadata } from "next"

import { ProfileForm } from "@/components/dashboard/settings/profile-form"
import { SignInMethods } from "@/components/dashboard/settings/sign-in-methods"
import { dashboardPaths } from "@/config/dashboard"
import { enabledSocialProviders, type SocialProviderId } from "@/lib/auth"
import {
  canManageOrganization,
  requireOrganization,
} from "@/lib/auth/organization"
import { db } from "@/lib/db"

export const metadata: Metadata = {
  title: "Settings",
  robots: { index: false, follow: false },
}

function isSocialProvider(id: string): id is SocialProviderId {
  return id === "google" || id === "github"
}

export default async function ProfileSettingsPage() {
  const { user, organization } = await requireOrganization(
    dashboardPaths.settings
  )
  const accounts = await db.account.findMany({
    where: { userId: user.id },
    select: { providerId: true },
  })

  return (
    <div className="flex flex-col gap-6">
      <ProfileForm
        user={user}
        organizationName={organization.name}
        canEditOrganization={canManageOrganization(organization.role)}
      >
        <SignInMethods
          linked={accounts.map((a) => a.providerId).filter(isSocialProvider)}
          available={enabledSocialProviders}
        />
      </ProfileForm>
    </div>
  )
}
