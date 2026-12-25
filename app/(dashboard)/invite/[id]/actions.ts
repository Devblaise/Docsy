"use server"

import { APIError } from "better-auth/api"
import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { auth } from "@/lib/auth"
import { DEFAULT_SIGNED_IN_PATH } from "@/lib/auth/redirects"
import { requireSession } from "@/lib/auth/session"
import { invitePath } from "@/lib/organization-roles"

export type AcceptInvitationState = { error?: string }

/** Joins the organization. Better Auth checks the email, status and expiry. */
export async function acceptInvitation(
  invitationId: string
): Promise<AcceptInvitationState> {
  await requireSession(invitePath(invitationId))
  const requestHeaders = await headers()

  try {
    const accepted = await auth.api.acceptInvitation({
      body: { invitationId },
      headers: requestHeaders,
    })
    // Refreshes the session cookie cache, as in onboarding.
    await auth.api.setActiveOrganization({
      body: { organizationId: accepted.invitation.organizationId },
      headers: requestHeaders,
    })
  } catch (error) {
    if (
      error instanceof APIError &&
      error.body?.code === "ORGANIZATION_MEMBERSHIP_LIMIT_REACHED"
    ) {
      return { error: "This organization is full. Ask its owner for help." }
    }
    console.error("[invite] couldn't accept invitation", error)
    return {
      error: "We couldn't accept this invitation. Refresh and try again.",
    }
  }

  redirect(DEFAULT_SIGNED_IN_PATH)
}
