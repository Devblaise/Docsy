import type { Metadata } from "next"
import Link from "next/link"

import { AcceptInvitation } from "@/components/invite/accept-invitation"
import { OnboardingHeader } from "@/components/onboarding/onboarding-header"
import { DocsyMark } from "@/components/shared/logo"
import { Button } from "@/components/ui/button"
import { DEFAULT_SIGNED_IN_PATH } from "@/lib/auth/redirects"
import { requireSession } from "@/lib/auth/session"
import { db } from "@/lib/db"
import { invitePath, roleLabel } from "@/lib/organization-roles"

export const metadata: Metadata = {
  title: "Invitation",
  robots: { index: false, follow: false },
  // Keeps the invite link out of requests to other sites.
  referrer: "no-referrer",
}

/** Where an invite link lands. Works before onboarding, for brand-new users. */
export default async function InvitePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const { user } = await requireSession(invitePath(id))

  const invitation = await db.invitation.findUnique({
    where: { id },
    select: {
      email: true,
      role: true,
      status: true,
      expiresAt: true,
      organization: { select: { name: true } },
      user: { select: { name: true } },
    },
  })
  const isRecipient =
    user.emailVerified &&
    invitation?.email.toLowerCase() === user.email.toLowerCase()
  const isOpen =
    invitation?.status === "pending" && invitation.expiresAt > new Date()

  let title: string
  let description: string
  if (invitation && isOpen && isRecipient) {
    title = `Join ${invitation.organization.name}`
    description = `${invitation.user.name} invited you as ${roleLabel(invitation.role ?? "member").toLowerCase()}. You'll share its documents and workspace.`
  } else if (invitation && isOpen) {
    // Doesn't name the organization or the invited address to someone else.
    title = "This invitation is for someone else"
    description = `You're signed in as ${user.email}. Sign out from the menu at the top, then open the link again with the invited account.`
  } else {
    title = "This invitation isn't valid"
    description =
      "It may have expired, been canceled or already been used. Ask for a new link."
  }

  return (
    <div className="flex min-h-svh flex-col">
      <OnboardingHeader user={user} title="Invitation" />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-8 px-4 py-16 sm:py-24">
        <div className="flex flex-col gap-3">
          <DocsyMark className="mb-3 size-10 rounded-xl" />
          <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
          <p className="text-muted-foreground">{description}</p>
        </div>
        {isOpen && isRecipient ? (
          <AcceptInvitation invitationId={id} />
        ) : (
          <Button
            variant="outline"
            size="lg"
            nativeButton={false}
            render={<Link href={DEFAULT_SIGNED_IN_PATH} />}
          >
            Go to your dashboard
          </Button>
        )}
      </main>
    </div>
  )
}
