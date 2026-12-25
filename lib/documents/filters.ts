import { dashboardPaths } from "@/config/dashboard"
import type { DocumentStatus } from "@/lib/generated/prisma/enums"

// The library's filter tabs and URLs, shared by the page and its controls.

export type LibraryFilterId = "all" | "indexed" | "indexing" | "failed"

export type LibraryFilter = {
  id: LibraryFilterId
  label: string
  /** Undefined: every status. */
  statuses?: DocumentStatus[]
}

export const libraryFilters: LibraryFilter[] = [
  { id: "all", label: "All" },
  { id: "indexed", label: "Indexed", statuses: ["indexed"] },
  // Waiting counts as indexing: either way it isn't searchable yet.
  { id: "indexing", label: "Indexing", statuses: ["queued", "indexing"] },
  { id: "failed", label: "Failed", statuses: ["failed"] },
]

/** Library URL with its state in the query string; defaults are left out. */
export function libraryHref({
  filter = "all",
  query = "",
  page = 1,
}: {
  filter?: LibraryFilterId
  query?: string
  page?: number
}) {
  const params = new URLSearchParams()
  if (filter !== "all") params.set("status", filter)
  if (query) params.set("q", query)
  if (page > 1) params.set("page", String(page))
  const search = params.toString()
  return search ? `${dashboardPaths.library}?${search}` : dashboardPaths.library
}
