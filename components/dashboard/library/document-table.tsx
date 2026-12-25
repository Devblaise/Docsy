import { FileIcon } from "lucide-react"

import { DocumentActions } from "@/components/dashboard/library/document-actions"
import { DocumentLink } from "@/components/dashboard/library/document-link"
import { DocumentStatusLabel } from "@/components/dashboard/library/document-status"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { partUnit } from "@/lib/documents/file-types"
import type { LibraryDocument } from "@/lib/documents/queries"
import { formatAgo, formatBytes, pluralize } from "@/lib/format"
import { cn } from "@/lib/utils"

const headClassName =
  "font-mono text-xs font-semibold tracking-wider text-muted-foreground uppercase"

function DocumentTable({
  documents,
  currentUserId,
  canManage,
}: {
  documents: LibraryDocument[]
  currentUserId: string
  /** Owners and admins delete anything; members, what they uploaded. */
  canManage: boolean
}) {
  return (
    <Table>
      <TableHeader className="bg-muted/50">
        <TableRow>
          <TableHead className={`${headClassName} pl-5`}>Name</TableHead>
          <TableHead className={`${headClassName} max-md:hidden md:min-w-28`}>
            Type
          </TableHead>
          <TableHead className={`${headClassName} sm:min-w-36`}>
            Status
          </TableHead>
          <TableHead className={`${headClassName} max-sm:hidden sm:min-w-32`}>
            Added
          </TableHead>
          <TableHead className="w-14 pr-5">
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {documents.map((document) => {
          const unit = partUnit(document.extension)
          return (
            <TableRow key={document.id}>
              {/* max-w-0 + the fixed columns: long names truncate, not scroll. */}
              <TableCell className="w-full max-w-0 py-3.5 pl-5">
                <div className="flex items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                    <FileIcon aria-hidden="true" className="size-4" />
                  </span>
                  <div className="grid min-w-0 gap-0.5">
                    <DocumentLink
                      document={document}
                      title={document.name}
                      className="truncate rounded-sm text-[15px] font-medium outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      {document.name}
                    </DocumentLink>
                    <span className="truncate text-muted-foreground">
                      {formatBytes(document.sizeBytes)}
                      {document.partCount && unit
                        ? ` · ${pluralize(document.partCount, unit)}`
                        : null}
                    </span>
                    {document.indexError ? (
                      <span
                        className={cn(
                          "text-xs whitespace-normal",
                          document.status === "failed"
                            ? "text-destructive"
                            : "text-muted-foreground"
                        )}
                      >
                        {document.indexError}
                      </span>
                    ) : null}
                  </div>
                </div>
              </TableCell>
              <TableCell className="max-md:hidden">
                <Badge
                  variant="outline"
                  className="rounded-md font-mono text-muted-foreground uppercase"
                >
                  {document.extension}
                </Badge>
              </TableCell>
              <TableCell>
                <DocumentStatusLabel status={document.status} />
              </TableCell>
              <TableCell className="font-mono text-xs text-muted-foreground max-sm:hidden">
                <time dateTime={document.createdAt.toISOString()}>
                  {formatAgo(document.createdAt)}
                </time>
              </TableCell>
              <TableCell className="pr-5 text-right">
                <DocumentActions
                  document={document}
                  canDelete={
                    canManage || document.uploadedById === currentUserId
                  }
                />
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}

export { DocumentTable }
