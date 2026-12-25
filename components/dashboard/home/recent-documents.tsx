import { FileIcon } from "lucide-react"
import Link from "next/link"

import {
  ListSection,
  listRowClassName,
} from "@/components/dashboard/home/list-section"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import { dashboardPaths } from "@/config/dashboard"
import type {
  DocumentStatus,
  RecentDocument,
} from "@/lib/dashboard/placeholder-data"
import { formatBytes, pluralize } from "@/lib/format"
import { cn } from "@/lib/utils"

const statusLabels: Record<DocumentStatus, string> = {
  indexed: "Indexed",
  indexing: "Indexing…",
}

function StatusIndicator({ status }: { status: DocumentStatus }) {
  const indexing = status === "indexing"

  return (
    <span
      className={cn(
        "flex items-center gap-1.5 font-mono text-xs whitespace-nowrap",
        indexing ? "text-muted-foreground" : "text-brand"
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "size-1.5 rounded-full bg-current",
          indexing && "animate-pulse motion-reduce:animate-none"
        )}
      />
      {statusLabels[status]}
    </span>
  )
}

function RecentDocuments({ documents }: { documents: RecentDocument[] }) {
  return (
    <ListSection
      id="recent-documents"
      title="Recent documents"
      linkLabel="Library"
      linkHref={dashboardPaths.library}
    >
      {documents.map((doc) => (
        <div key={doc.id} role="listitem">
          <Item
            className={listRowClassName}
            render={<Link href={`${dashboardPaths.library}/${doc.id}`} />}
          >
            <ItemMedia
              variant="icon"
              className="size-9 rounded-lg bg-muted text-muted-foreground"
            >
              <FileIcon />
            </ItemMedia>
            <ItemContent className="min-w-0 gap-0.5">
              <ItemTitle className="block truncate text-[15px]">
                {doc.name}
              </ItemTitle>
              <ItemDescription>
                {formatBytes(doc.sizeBytes)} ·{" "}
                {pluralize(doc.parts.count, doc.parts.unit)}
              </ItemDescription>
            </ItemContent>
            <ItemActions>
              <StatusIndicator status={doc.status} />
            </ItemActions>
          </Item>
        </div>
      ))}
    </ListSection>
  )
}

export { RecentDocuments }
