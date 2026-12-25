import "server-only"

import { db } from "@/lib/db"
import {
  libraryFilters,
  type LibraryFilter,
  type LibraryFilterId,
} from "@/lib/documents/filters"
import type { Prisma } from "@/lib/generated/prisma/client"

export const LIBRARY_PAGE_SIZE = 10

const listSelect = {
  id: true,
  name: true,
  extension: true,
  sizeBytes: true,
  status: true,
  createdAt: true,
  uploadedById: true,
  partCount: true,
  indexError: true,
} satisfies Prisma.DocumentSelect

export type LibraryDocument = Prisma.DocumentGetPayload<{
  select: typeof listSelect
}>

/** What the library shows: everything but unfinished uploads. */
function inLibrary(organizationId: string) {
  return {
    organizationId,
    status: { not: "uploading" },
  } satisfies Prisma.DocumentWhereInput
}

export function countDocuments(organizationId: string) {
  return db.document.count({ where: inLibrary(organizationId) })
}

/** Whether anything is on its way to being indexed, and if it's moving. */
export async function getIndexingState(organizationId: string) {
  const [active, waiting] = await Promise.all([
    db.document.count({
      where: {
        organizationId,
        OR: [{ status: "indexing" }, { status: "queued", indexError: null }],
      },
    }),
    db.document.count({
      where: { organizationId, status: "queued", indexError: { not: null } },
    }),
  ])
  return { active: active > 0, pending: active + waiting > 0 }
}

export function getRecentDocuments(organizationId: string) {
  return db.document.findMany({
    where: inLibrary(organizationId),
    orderBy: [{ createdAt: "desc" }, { id: "asc" }],
    take: 3,
    select: listSelect,
  })
}

/** One page of the library, with the counts for its filter tabs. */
export async function getLibraryPage(
  organizationId: string,
  {
    filter,
    query,
    page: requestedPage,
  }: { filter: LibraryFilter; query: string; page: number }
) {
  const matching = {
    ...inLibrary(organizationId),
    ...(query && {
      // Prisma doesn't escape LIKE wildcards, and "_" is common in file names.
      name: {
        contains: query.replace(/[\\%_]/g, "\\$&"),
        mode: "insensitive" as const,
      },
    }),
  }
  const groups = await db.document.groupBy({
    by: ["status"],
    where: matching,
    _count: { _all: true },
  })
  const counts = Object.fromEntries(
    libraryFilters.map(({ id, statuses }) => [
      id,
      groups
        .filter((group) => !statuses || statuses.includes(group.status))
        .reduce((sum, group) => sum + group._count._all, 0),
    ])
  ) as Record<LibraryFilterId, number>

  const total = counts[filter.id]
  const pageCount = Math.max(1, Math.ceil(total / LIBRARY_PAGE_SIZE))
  const page = Math.min(Math.max(requestedPage, 1), pageCount)
  const documents = await db.document.findMany({
    where: filter.statuses
      ? { ...matching, status: { in: filter.statuses } }
      : matching,
    orderBy: [{ createdAt: "desc" }, { id: "asc" }],
    skip: (page - 1) * LIBRARY_PAGE_SIZE,
    take: LIBRARY_PAGE_SIZE,
    select: listSelect,
  })

  return { documents, counts, total, page, pageCount }
}

/** Newest first. Beyond this many, older ones can't be picked for a chat. */
const PICKER_LIMIT = 500

/** The documents to choose from when starting a chat, ready or not. */
export function getDocumentChoices(organizationId: string) {
  return db.document.findMany({
    where: {
      organizationId,
      status: { in: ["indexed", "indexing", "queued"] },
    },
    orderBy: [{ createdAt: "desc" }, { id: "asc" }],
    take: PICKER_LIMIT,
    select: {
      id: true,
      name: true,
      extension: true,
      sizeBytes: true,
      status: true,
      partCount: true,
    },
  })
}

export type DocumentChoice = Awaited<
  ReturnType<typeof getDocumentChoices>
>[number]
