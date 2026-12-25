import Link from "next/link"

import {
  libraryFilters,
  libraryHref,
  type LibraryFilterId,
} from "@/lib/documents/filters"
import { cn } from "@/lib/utils"

/** All / Indexed / Indexing / Failed: links, like the settings tabs. */
function LibraryFilters({
  current,
  counts,
  query,
}: {
  current: LibraryFilterId
  counts: Record<LibraryFilterId, number>
  query: string
}) {
  return (
    <nav aria-label="Filter by status" className="max-w-full">
      <ul className="inline-flex max-w-full items-center gap-0.5 overflow-x-auto rounded-lg bg-muted p-[3px]">
        {libraryFilters.map(({ id, label }) => {
          const active = id === current
          return (
            <li key={id}>
              <Link
                href={libraryHref({ filter: id, query })}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50",
                  active && "bg-background text-foreground shadow-sm"
                )}
              >
                {label}
                <span className="font-normal tabular-nums opacity-70">
                  {counts[id]}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export { LibraryFilters }
