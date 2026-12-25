"use server"

import { APIError } from "better-auth/api"
import { revalidatePath } from "next/cache"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { after } from "next/server"

import { dashboardPaths } from "@/config/dashboard"
import { auth } from "@/lib/auth"
import {
  canManageOrganization,
  requireOrganization,
} from "@/lib/auth/organization"
import { MAX_AVATAR_UPLOAD_BYTES } from "@/lib/avatar"
import { cleanUpAvatars, saveAvatar } from "@/lib/avatar-storage"
import {
  normalizeOrganizationName,
  validateOrganizationName,
} from "@/lib/organization-name"
import { normalizeProfileName, validateProfileName } from "@/lib/profile-name"
import { isStorageConfigured } from "@/lib/storage"

export type FormState = {
  status?: "success" | "error"
  message?: string
  /** Which field the error belongs to, so it can be shown under it. */
  field?: "name" | "organization" | "confirmation"
}

/** Shows changes in the sidebar, header and every settings tab. */
function revalidateDashboard() {
  revalidatePath(dashboardPaths.home, "layout")
}

/** Saves the user's name and, for owners and admins, the organization name. */
export async function updateProfile(
  _previous: FormState,
  formData: FormData
): Promise<FormState> {
  const { user, organization } = await requireOrganization(
    dashboardPaths.settings
  )

  const name = normalizeProfileName(String(formData.get("name") ?? ""))
  const invalidName = validateProfileName(name)
  if (invalidName) {
    return { status: "error", field: "name", message: invalidName }
  }

  // Members see the organization field read-only and don't submit it.
  const rawOrganization = formData.get("organization")
  const organizationName =
    typeof rawOrganization === "string" &&
    canManageOrganization(organization.role)
      ? normalizeOrganizationName(rawOrganization)
      : organization.name
  const invalidOrganization = validateOrganizationName(organizationName)
  if (invalidOrganization) {
    return {
      status: "error",
      field: "organization",
      message: invalidOrganization,
    }
  }

  const requestHeaders = await headers()
  try {
    if (name !== user.name) {
      await auth.api.updateUser({ body: { name }, headers: requestHeaders })
    }
    if (organizationName !== organization.name) {
      // Better Auth checks the member's permission to update it again here.
      await auth.api.updateOrganization({
        body: {
          organizationId: organization.id,
          data: { name: organizationName },
        },
        headers: requestHeaders,
      })
    }
  } catch (error) {
    console.error("[settings] couldn't update profile", error)
    return {
      status: "error",
      message: "We couldn't save your changes. Please try again.",
    }
  }

  revalidateDashboard()
  return { status: "success", message: "Changes saved." }
}

/** Replaces the profile photo. The browser has already cropped and shrunk it. */
export async function uploadAvatar(formData: FormData): Promise<FormState> {
  const { user } = await requireOrganization(dashboardPaths.settings)
  if (!isStorageConfigured) {
    console.error("[settings] STORAGE_* environment variables are not set")
    return { status: "error", message: "File storage isn't set up yet." }
  }

  const photo = formData.get("photo")
  if (!(photo instanceof File) || photo.size === 0) {
    return { status: "error", message: "Choose a photo first." }
  }
  if (photo.size > MAX_AVATAR_UPLOAD_BYTES) {
    return { status: "error", message: "That photo is too large." }
  }

  try {
    const saved = await saveAvatar(
      user.id,
      new Uint8Array(await photo.arrayBuffer())
    )
    if (!saved) {
      return { status: "error", message: "Use a JPG, PNG or WebP photo." }
    }
    await auth.api.updateUser({
      body: { image: saved.url },
      headers: await headers(),
    })
    // Only once the new one is in place.
    after(() => cleanUpAvatars(user.id, saved.file))
  } catch (error) {
    console.error("[settings] couldn't upload avatar", error)
    return {
      status: "error",
      message: "We couldn't upload your photo. Please try again.",
    }
  }
  revalidateDashboard()
  return { status: "success", message: "Photo updated." }
}

/** Removes the profile photo; the avatar falls back to initials. */
export async function removeAvatar(): Promise<FormState> {
  const { user } = await requireOrganization(dashboardPaths.settings)
  try {
    await auth.api.updateUser({
      body: { image: null },
      headers: await headers(),
    })
    after(() => cleanUpAvatars(user.id))
  } catch (error) {
    console.error("[settings] couldn't remove avatar", error)
    return {
      status: "error",
      message: "We couldn't remove your photo. Please try again.",
    }
  }
  revalidateDashboard()
  return { status: "success", message: "Photo removed." }
}

/**
 * Deletes the signed-in user after they've typed their email to confirm.
 * Organizations only they belong to go with them (see lib/auth/index.ts).
 */
export async function deleteAccount(
  _previous: FormState,
  formData: FormData
): Promise<FormState> {
  const { user } = await requireOrganization(dashboardPaths.dangerZone)

  const confirmation = String(formData.get("confirmation") ?? "").trim()
  if (confirmation.toLowerCase() !== user.email.toLowerCase()) {
    return {
      status: "error",
      field: "confirmation",
      message: "Type your email address exactly to confirm.",
    }
  }

  try {
    await auth.api.deleteUser({ body: {}, headers: await headers() })
  } catch (error) {
    if (error instanceof APIError) {
      if (error.body?.code === "SESSION_EXPIRED") {
        return {
          status: "error",
          message:
            "For your security, sign out and sign in again, then delete your account within a day.",
        }
      }
      if (error.status === "BAD_REQUEST" && error.body?.message) {
        return { status: "error", message: error.body.message }
      }
    }
    console.error("[settings] couldn't delete account", error)
    return {
      status: "error",
      message: "We couldn't delete your account. Please try again.",
    }
  }

  redirect("/")
}
