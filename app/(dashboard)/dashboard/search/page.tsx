import type { Metadata } from "next"
import { CircleAlertIcon, FileSearchIcon, SearchIcon } from "lucide-react"

import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { LibraryPagination } from "@/components/dashboard/library/library-pagination"
import { SearchForm } from "@/components/dashboard/search/search-form"
import {
  AskInstead,
  PassageCard,
} from "@/components/dashboard/search/search-results"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { dashboardPaths } from "@/config/dashboard"
import { requireOrganization } from "@/lib/auth/organization"
import {
  MAX_QUERY_LENGTH,
  searchPassages,
  type Passage,
} from "@/lib/documents/search"
import { pluralize } from "@/lib/format"

export const metadata: Metadata = {
  title: "Search",
  robots: { index: false, follow: false },
}

const PAGE_SIZE = 8
const MAX_RESULTS = 40

function first(value: string | string[] | undefined) {
  return (Array.isArray(value) ? value[0] : value) ?? ""
}

function Notice({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode
  title: string
  children: React.ReactNode
}) {
  return (
    <Empty className="border py-16">
      <EmptyHeader>
        <EmptyMedia variant="icon">{icon}</EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription className="wrap-anywhere">
          {children}
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}

function Results({
  query,
  passages,
  requestedPage,
}: {
  query: string
  passages: Passage[]
  requestedPage: number
}) {
  const pageCount = Math.ceil(passages.length / PAGE_SIZE)
  const page = Math.min(Math.max(requestedPage, 1), pageCount)
  const start = (page - 1) * PAGE_SIZE
  const shown = passages.slice(start, start + PAGE_SIZE)
  const documentIds = [...new Set(passages.map((p) => p.documentId))]

  return (
    <>
      <p className="text-right font-mono text-xs text-muted-foreground">
        {pluralize(passages.length, "passage")} ·{" "}
        {pluralize(documentIds.length, "document")}
      </p>
      <AskInstead query={query} documentIds={documentIds} />
      <ol className="flex flex-col gap-4">
        {shown.map((passage) => (
          <PassageCard key={passage.id} passage={passage} query={query} />
        ))}
      </ol>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <p className="font-mono text-xs text-muted-foreground">
          {start + 1}–{start + shown.length} of{" "}
          {pluralize(passages.length, "passage")}
        </p>
        {pageCount > 1 ? (
          <LibraryPagination
            page={page}
            pageCount={pageCount}
            hrefFor={(n) =>
              `${dashboardPaths.search}?${new URLSearchParams({
                q: query,
                ...(n > 1 && { page: String(n) }),
              })}`
            }
          />
        ) : null}
      </div>
    </>
  )
}

/** Finds passages inside the organization's documents. */
export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const { user, organization } = await requireOrganization(
    dashboardPaths.search
  )
  const params = await searchParams
  const query = first(params.q)
    .replaceAll("\0", "")
    .trim()
    .slice(0, MAX_QUERY_LENGTH)
    .toWellFormed()

  let passages: Passage[] | null = []
  if (query) {
    try {
      passages = await searchPassages(organization.id, query, {
        limit: MAX_RESULTS,
      })
    } catch (error) {
      console.error("[search]", error)
      passages = null
    }
  }

  return (
    <>
      <DashboardHeader title="Search" user={user} />
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-5 px-4 py-6 sm:px-6">
        <SearchForm key={query} query={query} maxLength={MAX_QUERY_LENGTH} />
        {!query ? (
          <Notice icon={<SearchIcon />} title="Search by meaning or by words">
            Finds the exact passage, page and file, across everything in your
            library that&apos;s indexed.
          </Notice>
        ) : passages === null ? (
          <Notice icon={<CircleAlertIcon />} title="Search is busy">
            Please try again in a minute.
          </Notice>
        ) : passages.length === 0 ? (
          <Notice icon={<FileSearchIcon />} title="Nothing found">
            No indexed document mentions “{query}” or anything close to it.
          </Notice>
        ) : (
          <Results
            query={query}
            passages={passages}
            requestedPage={Number.parseInt(first(params.page), 10) || 1}
          />
        )}
      </div>
    </>
  )
}
