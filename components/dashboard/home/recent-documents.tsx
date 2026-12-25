import { FileIcon } from "lucide-react"

import {
  ListSection,
  listRowClassName,
} from "@/components/dashboard/home/list-section"
import { DocumentLink } from "@/components/dashboard/library/document-link"
import { DocumentStatusLabel } from "@/components/dashboard/library/document-status"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import { dashboardPaths } from "@/config/dashboard"
import type { LibraryDocument } from "@/lib/documents/queries"
import { formatAgo, formatBytes } from "@/lib/format"

function RecentDocuments({ documents }: { documents: LibraryDocument[] }) {
  return (
    <ListSection
      id="recent-documents"
      title="Recent documents"
      linkLabel="Library"
      linkHref={dashboardPaths.library}
    >
      {documents.length === 0 ? (
        <p className="px-5 py-8 text-center text-sm text-muted-foreground">
          Nothing here yet. Upload a document to get started.
        </p>
      ) : null}
      {documents.map((doc) => (
        <div key={doc.id} role="listitem">
          <Item
            className={listRowClassName}
            render={<DocumentLink document={doc} />}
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
                {formatBytes(doc.sizeBytes)} · {formatAgo(doc.createdAt)}
              </ItemDescription>
            </ItemContent>
            <ItemActions>
              <DocumentStatusLabel status={doc.status} />
            </ItemActions>
          </Item>
        </div>
      ))}
    </ListSection>
  )
}

export { RecentDocuments }
