"use client"

import {
  DownloadIcon,
  EllipsisVerticalIcon,
  ExternalLinkIcon,
  RotateCwIcon,
  Trash2Icon,
} from "lucide-react"
import { useState, useTransition } from "react"

import {
  deleteDocument,
  retryIndexing,
} from "@/app/(dashboard)/dashboard/library/actions"
import { DocumentLink } from "@/components/dashboard/library/document-link"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { FieldError } from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"
import { documentFilePath, opensInBrowser } from "@/lib/documents/file-types"
import type { DocumentStatus } from "@/lib/generated/prisma/enums"

/** Row menu: open, download, and delete for people who may. */
function DocumentActions({
  document,
  canDelete,
}: {
  document: {
    id: string
    name: string
    extension: string
    status: DocumentStatus
  }
  canDelete: boolean
}) {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [deleting, startDeleting] = useTransition()
  const [, startRetrying] = useTransition()

  async function retry() {
    // If it can't even be queued, the row stays "Failed".
    await retryIndexing(document.id)
  }

  function confirm() {
    startDeleting(async () => {
      const result = await deleteDocument(document.id)
      if (result.error) setError(result.error)
      else setOpen(false)
    })
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Actions for ${document.name}`}
            />
          }
        >
          <EllipsisVerticalIcon />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-40">
          <DropdownMenuGroup>
            {opensInBrowser(document.extension) ? (
              <DropdownMenuItem render={<DocumentLink document={document} />}>
                <ExternalLinkIcon />
                Open
              </DropdownMenuItem>
            ) : null}
            <DropdownMenuItem
              render={
                <a href={documentFilePath(document.id, { download: true })} />
              }
            >
              <DownloadIcon />
              Download
            </DropdownMenuItem>
            {document.status === "failed" ? (
              <DropdownMenuItem onClick={() => startRetrying(() => retry())}>
                <RotateCwIcon />
                Index again
              </DropdownMenuItem>
            ) : null}
          </DropdownMenuGroup>
          {canDelete ? (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => {
                    setError(null)
                    setOpen(true)
                  }}
                >
                  <Trash2Icon />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog
        open={open}
        onOpenChange={(next) => !deleting && setOpen(next)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this document?</AlertDialogTitle>
            <AlertDialogDescription className="wrap-anywhere">
              {document.name} is removed from the library for everyone in your
              organization. It can&apos;t be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {error ? <FieldError>{error}</FieldError> : null}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <Button variant="destructive" disabled={deleting} onClick={confirm}>
              {deleting ? <Spinner data-icon="inline-start" /> : null}
              Delete
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

export { DocumentActions }
