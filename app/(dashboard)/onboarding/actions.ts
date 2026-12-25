"use server"

import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { auth } from "@/lib/auth"
import {
  createOrganizationSlug,
  getActiveOrganization,
} from "@/lib/auth/organization"
import { DEFAULT_SIGNED_IN_PATH, ONBOARDING_PATH } from "@/lib/auth/redirects"
import { requireSession } from "@/lib/auth/session"
import {
  normalizeOrganizationName,
  validateOrganizationName,
} from "@/lib/organization-name"

export type CreateOrganizationState = {
  error?: string
}

/**
 * Creates the user's first organization, makes them its owner and sets it as
 * their active workspace, then sends them to the dashboard.
 */
export async function createOrganization(
  _previous: CreateOrganizationState,
  formData: FormData
): Promise<CreateOrganizationState> {
  const { user } = await requireSession(ONBOARDING_PATH)

  const name = normalizeOrganizationName(String(formData.get("name") ?? ""))
  const invalid = validateOrganizationName(name)
  if (invalid) return { error: invalid }

  // Onboarding runs once: a second submit (another tab, a retry) shouldn't
  // create a second organization.
  if (await getActiveOrganization(user.id)) {
    redirect(DEFAULT_SIGNED_IN_PATH)
  }

  const requestHeaders = await headers()
  try {
    const organization = await auth.api.createOrganization({
      body: { name, slug: createOrganizationSlug(name) },
      headers: requestHeaders,
    })
    if (!organization) throw new Error("createOrganization returned nothing")

    // createOrganization stores the active organization but doesn't refresh
    // the session cookie cache; this call does (through nextCookies).
    await auth.api.setActiveOrganization({
      body: { organizationId: organization.id },
      headers: requestHeaders,
    })
  } catch (error) {
    console.error("[onboarding] couldn't create organization", error)
    return { error: "We couldn't set up your organization. Please try again." }
  }

  redirect(DEFAULT_SIGNED_IN_PATH)
}
