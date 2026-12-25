import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import Link from "next/link"

import { Button, buttonVariants } from "@/components/ui/button"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
} from "@/components/ui/pagination"
import { cn } from "@/lib/utils"

/** First, last, and the current page with its neighbours; null is a gap. */
function pageList(page: number, pageCount: number) {
  const pages: (number | null)[] = []
  for (let n = 1; n <= pageCount; n++) {
    if (n === 1 || n === pageCount || Math.abs(n - page) <= 1) pages.push(n)
    else if (pages.at(-1) !== null) pages.push(null)
  }
  return pages
}

/** next/link styled as buttons: the shadcn PaginationLink reloads the page. */
function LibraryPagination({
  page,
  pageCount,
  hrefFor,
}: {
  page: number
  pageCount: number
  hrefFor: (page: number) => string
}) {
  function step(target: number, content: React.ReactNode) {
    const enabled = target >= 1 && target <= pageCount
    return enabled ? (
      <Link
        href={hrefFor(target)}
        className={cn(buttonVariants({ variant: "outline" }))}
      >
        {content}
      </Link>
    ) : (
      <Button variant="outline" disabled>
        {content}
      </Button>
    )
  }

  return (
    <Pagination className="mx-0 w-auto">
      <PaginationContent className="gap-1.5">
        <PaginationItem>
          {step(
            page - 1,
            <>
              <ChevronLeftIcon data-icon="inline-start" />
              Previous
            </>
          )}
        </PaginationItem>
        {pageList(page, pageCount).map((n, index) => (
          <PaginationItem key={n ?? `gap-${index}`} className="max-sm:hidden">
            {n === null ? (
              <PaginationEllipsis />
            ) : (
              <Link
                href={hrefFor(n)}
                aria-label={`Page ${n}`}
                aria-current={n === page ? "page" : undefined}
                className={cn(
                  buttonVariants({
                    variant: n === page ? "default" : "outline",
                    size: "icon",
                  })
                )}
              >
                {n}
              </Link>
            )}
          </PaginationItem>
        ))}
        <PaginationItem>
          {step(
            page + 1,
            <>
              Next
              <ChevronRightIcon data-icon="inline-end" />
            </>
          )}
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}

export { LibraryPagination }
