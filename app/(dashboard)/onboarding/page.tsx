import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { OnboardingHeader } from "@/components/onboarding/onboarding-header"
import { OrganizationForm } from "@/components/onboarding/organization-form"
import { getActiveOrganization } from "@/lib/auth/organization"
import { DEFAULT_SIGNED_IN_PATH, ONBOARDING_PATH } from "@/lib/auth/redirects"
import { requireSession } from "@/lib/auth/session"

export const metadata: Metadata = {
  title: "Welcome",
  robots: { index: false, follow: false },
}

/** First stop after sign-in for anyone without an organization. */
export default async function OnboardingPage() {
  const { user, session } = await requireSession(ONBOARDING_PATH)

  // Already set up: onboarding only runs once.
  if (await getActiveOrganization(user.id, session.activeOrganizationId)) {
    redirect(DEFAULT_SIGNED_IN_PATH)
  }

  return (
    <div className="flex min-h-svh flex-col">
      <OnboardingHeader user={user} />
      <main className="flex flex-1 flex-col">
        <OrganizationForm />
      </main>
    </div>
  )
}
