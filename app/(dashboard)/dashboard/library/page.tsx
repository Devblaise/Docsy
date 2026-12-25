import type { Metadata } from "next"
import { FileSearchIcon, LibraryIcon } from "lucide-react"

import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { DocumentTable } from "@/components/dashboard/library/document-table"
import { IndexingWatcher } from "@/components/dashboard/library/indexing-watcher"
import { LibraryFilters } from "@/components/dashboard/library/library-filters"
import { LibraryPagination } from "@/components/dashboard/library/library-pagination"
import { LibrarySearch } from "@/components/dashboard/library/library-search"
import { UploadButton } from "@/components/dashboard/library/upload-button"
import { Card } from "@/components/ui/card"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { dashboardPaths } from "@/config/dashboard"
import {
  canManageOrganization,
  requireOrganization,
} from "@/lib/auth/organization"
import { libraryFilters, libraryHref } from "@/lib/documents/filters"
import {
  countDocuments,
  getIndexingState,
  getLibraryPage,
  LIBRARY_PAGE_SIZE,
} from "@/lib/documents/queries"
import { pluralize } from "@/lib/format"

export const metadata: Metadata = {
  title: "Library",
  robots: { index: false, follow: false },
}

function first(value: string | string[] | undefined) {
  return (Array.isArray(value) ? value[0] : value) ?? ""
}

/** The organization's shared documents. */
export default async function LibraryPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const { user, organization } = await requireOrganization(
    dashboardPaths.library
  )

  const params = await searchParams
  const query = first(params.q).trim().slice(0, 100)
  const filter =
    libraryFilters.find(({ id }) => id === first(params.status)) ??
    libraryFilters[0]
  const [
    documentCount,
    indexing,
    { documents, counts, total, page, pageCount },
  ] = await Promise.all([
    countDocuments(organization.id),
    getIndexingState(organization.id),
    getLibraryPage(organization.id, {
      filter,
      query,
      page: Number.parseInt(first(params.page), 10) || 1,
    }),
  ])
  const start = (page - 1) * LIBRARY_PAGE_SIZE

  return (
    <>
      <DashboardHeader title="Library" user={user} />
      {indexing.pending ? <IndexingWatcher active={indexing.active} /> : null}
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6 lg:py-12">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 flex-col gap-2">
            <h2 className="text-3xl font-semibold tracking-tight">Library</h2>
            <p className="text-muted-foreground">
              {pluralize(documentCount, "document")} · shared with everyone in{" "}
              {organization.name}.
            </p>
          </div>
          <UploadButton />
        </div>

        {documentCount === 0 ? (
          <Empty className="border py-16">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <LibraryIcon />
              </EmptyMedia>
              <EmptyTitle>No documents yet</EmptyTitle>
              <EmptyDescription>
                Upload PDFs, Word files, slides, spreadsheets or scans to start
                your library.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <LibraryFilters
                current={filter.id}
                counts={counts}
                query={query}
              />
              <LibrarySearch query={query} filter={filter.id} />
            </div>

            {total === 0 ? (
              <Empty className="border py-16">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <FileSearchIcon />
                  </EmptyMedia>
                  <EmptyTitle>No matching documents</EmptyTitle>
                  <EmptyDescription className="wrap-anywhere">
                    {query
                      ? `Nothing here has “${query}” in its name.`
                      : "Nothing has this status right now."}
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : (
              <Card className="gap-0 py-0">
                <DocumentTable
                  documents={documents}
                  currentUserId={user.id}
                  canManage={canManageOrganization(organization.role)}
                />
                <div className="flex flex-wrap items-center justify-between gap-3 border-t px-5 py-3">
                  <p className="font-mono text-xs text-muted-foreground">
                    {start + 1}–{start + documents.length} of{" "}
                    {pluralize(total, "document")}
                  </p>
                  {pageCount > 1 ? (
                    <LibraryPagination
                      page={page}
                      pageCount={pageCount}
                      hrefFor={(n) =>
                        libraryHref({ filter: filter.id, query, page: n })
                      }
                    />
                  ) : null}
                </div>
              </Card>
            )}
          </div>
        )}
      </div>
    </>
  )
}
