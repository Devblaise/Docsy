"use server"

import { revalidatePath } from "next/cache"
import { after } from "next/server"

import { dashboardPaths } from "@/config/dashboard"
import {
  canManageOrganization,
  requireOrganization,
} from "@/lib/auth/organization"
import { addToLibrary, checkDocumentLimit } from "@/lib/billing/usage"
import { db } from "@/lib/db"
import {
  documentTypes,
  fileExtension,
  validateFile,
} from "@/lib/documents/file-types"
import {
  indexDocument,
  resumeOrganizationIndexing,
} from "@/lib/documents/indexing"
import {
  deleteOrganizationFiles,
  deleteStoredDocuments,
  isStorageConfigured,
  isStored,
  signUpload,
} from "@/lib/storage"

export type LibraryActionResult = { error?: string }
export type StartUploadResult =
  | { error: string }
  | { id: string; url: string; fields: Record<string, string> }

const FALLBACK = "Something went wrong. Please try again."
const NOT_ALLOWED = "You don't have permission to do that."
const DAY = 24 * 60 * 60 * 1000

/** The sidebar count and the home page show documents too. */
function revalidateDocuments() {
  revalidatePath(dashboardPaths.home, "layout")
}

/** Uploads whose tab was closed or whose connection dropped. */
async function deleteAbandonedUploads(organizationId: string) {
  try {
    const abandoned = await db.document.findMany({
      where: {
        organizationId,
        status: "uploading",
        createdAt: { lt: new Date(Date.now() - DAY) },
      },
      select: { id: true, organizationId: true },
      take: 100,
    })
    if (abandoned.length === 0) return
    await deleteStoredDocuments(abandoned)
    await db.document.deleteMany({
      where: { id: { in: abandoned.map((d) => d.id) }, status: "uploading" },
    })
  } catch (error) {
    console.error("[library] couldn't clean up abandoned uploads", error)
  }
}

/**
 * Step 1 of an upload: records the file and signs a form the browser posts it
 * with, straight to storage. Every member can add to the shared library.
 */
export async function startUpload(input: {
  organizationId: string
  name: string
  size: number
}): Promise<StartUploadResult> {
  const { user, organization } = await requireOrganization(
    dashboardPaths.library
  )
  // Another tab may have switched organization since this one was opened.
  if (input.organizationId !== organization.id) {
    return { error: "You switched organization. Refresh the page." }
  }
  if (!isStorageConfigured) {
    console.error("[library] STORAGE_* environment variables are not set")
    return { error: "File storage isn't set up yet." }
  }

  // Postgres text can't hold NUL, and control characters break listings.
  const name = String(input.name).replace(/\p{Cc}/gu, "")
  const size = Number(input.size)
  const invalid = validateFile({ name, size })
  if (invalid) return { error: invalid }
  const extension = fileExtension(name)

  after(() => deleteAbandonedUploads(organization.id))

  try {
    const full = await checkDocumentLimit(organization.id)
    if (full) return { error: full }

    const document = await db.document.create({
      data: {
        organizationId: organization.id,
        uploadedById: user.id,
        name,
        extension,
        sizeBytes: size,
      },
      select: { id: true, organizationId: true },
    })
    const { url, fields } = await signUpload(document, {
      size,
      contentType: documentTypes[extension],
    })
    return { id: document.id, url, fields }
  } catch (error) {
    console.error("[library] couldn't start upload", error)
    return { error: FALLBACK }
  }
}

/** Step 2: once the file is in storage, the document joins the library. */
export async function finishUpload(
  documentId: string
): Promise<LibraryActionResult> {
  const { user, organization } = await requireOrganization(
    dashboardPaths.library
  )
  const id = String(documentId)

  try {
    const document = await db.document.findFirst({
      where: {
        id,
        organizationId: organization.id,
        uploadedById: user.id,
        status: "uploading",
      },
      select: { id: true, organizationId: true },
    })
    if (!document || !(await isStored(document))) {
      return { error: "The upload didn't arrive. Please try again." }
    }
    const full = await addToLibrary(document)
    if (full) {
      await deleteStoredDocuments([document])
      await db.document.deleteMany({
        where: { id: document.id, status: "uploading" },
      })
      return { error: full }
    }
    after(() => indexDocument(document.id))
  } catch (error) {
    console.error("[library] couldn't finish upload", error)
    return { error: FALLBACK }
  }
  revalidateDocuments()
  return {}
}

/** Called by the library while documents are waiting; see IndexingWatcher. */
export async function resumeIndexing() {
  const { organization } = await requireOrganization(dashboardPaths.library)
  after(() => resumeOrganizationIndexing(organization.id))
}

/** "Try again" on a failed document, for anyone who can see it. */
export async function retryIndexing(
  documentId: string
): Promise<LibraryActionResult> {
  const { organization } = await requireOrganization(dashboardPaths.library)
  const id = String(documentId)

  try {
    const { count } = await db.document.updateMany({
      where: { id, organizationId: organization.id, status: "failed" },
      data: { status: "queued", indexError: null, indexAttempts: 0 },
    })
    if (count > 0) after(() => indexDocument(id))
  } catch (error) {
    console.error("[library] couldn't retry indexing", error)
    return { error: FALLBACK }
  }
  revalidateDocuments()
  return {}
}

/** People can delete what they uploaded; owners and admins, anything. */
export async function deleteDocument(
  documentId: string
): Promise<LibraryActionResult> {
  const { user, organization } = await requireOrganization(
    dashboardPaths.library
  )

  try {
    const document = await db.document.findFirst({
      where: { id: String(documentId), organizationId: organization.id },
      select: { id: true, organizationId: true, uploadedById: true },
    })
    if (document) {
      if (
        document.uploadedById !== user.id &&
        !canManageOrganization(organization.role)
      ) {
        return { error: NOT_ALLOWED }
      }
      // The file first: if that fails the row stays, so it can be retried.
      await deleteStoredDocuments([document])
      await db.document.deleteMany({ where: { id: document.id } })
    }
  } catch (error) {
    console.error("[library] couldn't delete document", error)
    return { error: FALLBACK }
  }
  revalidateDocuments()
  return {}
}

/** Deletes every document of the organization. Owners and admins only. */
export async function clearLibrary(): Promise<LibraryActionResult> {
  const { organization } = await requireOrganization(dashboardPaths.dangerZone)
  if (!canManageOrganization(organization.role)) return { error: NOT_ALLOWED }

  try {
    await deleteOrganizationFiles(organization.id)
    await db.document.deleteMany({ where: { organizationId: organization.id } })
  } catch (error) {
    console.error("[library] couldn't clear library", error)
    return { error: FALLBACK }
  }
  revalidateDocuments()
  return {}
}
