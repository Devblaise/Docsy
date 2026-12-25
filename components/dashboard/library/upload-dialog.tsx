"use client"

import {
  ArrowUpFromLineIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  FileIcon,
  RotateCwIcon,
} from "lucide-react"
import { useState } from "react"

import type { UploadItem } from "@/components/dashboard/library/upload-provider"
import {
  PlanLimitNotice,
  type PlanLimit,
} from "@/components/dashboard/plan-limit-notice"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import { Progress } from "@/components/ui/progress"
import { acceptedExtensions, MAX_FILE_MB } from "@/lib/documents/file-types"
import { formatBytes } from "@/lib/format"
import { cn } from "@/lib/utils"

/** A file input dressed as a drop area: click, keyboard and drag all work. */
function DropArea({ onAddFiles }: { onAddFiles: (files: File[]) => void }) {
  const [dragging, setDragging] = useState(false)

  return (
    <label
      onDragOver={() => setDragging(true)}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault()
        setDragging(false)
        onAddFiles(Array.from(event.dataTransfer.files))
      }}
      className={cn(
        "flex cursor-pointer flex-col items-center gap-1 rounded-xl border border-dashed bg-muted/50 px-4 py-8 text-center transition-colors hover:border-brand has-focus-visible:border-ring has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
        dragging && "border-brand bg-brand/10"
      )}
    >
      <input
        type="file"
        multiple
        accept={acceptedExtensions}
        className="sr-only"
        onChange={(event) => {
          onAddFiles(Array.from(event.target.files ?? []))
          // So picking the same file again counts as a change.
          event.target.value = ""
        }}
      />
      <ArrowUpFromLineIcon
        aria-hidden="true"
        className="mb-3 size-6 text-muted-foreground"
      />
      <span className="text-[15px] font-semibold">
        Drop files here or click to upload
      </span>
      <span className="text-muted-foreground">
        PDF, Word, slides, spreadsheets, text, scans · up to {MAX_FILE_MB} MB
      </span>
    </label>
  )
}

function UploadRow({
  item,
  onRetry,
}: {
  item: UploadItem
  onRetry: (item: UploadItem) => void
}) {
  const { file, status, progress, error } = item

  return (
    <Item role="listitem" className="flex-nowrap border-border">
      <ItemMedia variant="icon" className="text-muted-foreground">
        <FileIcon />
      </ItemMedia>
      <ItemContent className="min-w-0 gap-1">
        <ItemTitle className="block w-full truncate">{file.name}</ItemTitle>
        {status === "uploading" ? (
          <Progress
            value={progress}
            aria-label={`Uploading ${file.name}`}
            className="py-1.5 **:data-[slot=progress-indicator]:bg-brand"
          />
        ) : (
          <ItemDescription className={cn(error && "text-destructive")}>
            {error ??
              (status === "waiting" ? "Waiting…" : formatBytes(file.size))}
          </ItemDescription>
        )}
      </ItemContent>
      <ItemActions>
        {status === "uploading" ? (
          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            {progress}%
          </span>
        ) : null}
        {status === "done" ? (
          <CircleCheckIcon
            aria-label="Uploaded"
            className="size-4 text-brand"
          />
        ) : null}
        {status === "error" && item.canRetry ? (
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Try ${file.name} again`}
            onClick={() => onRetry(item)}
          >
            <RotateCwIcon />
          </Button>
        ) : null}
        {status === "error" && !item.canRetry ? (
          <CircleAlertIcon
            aria-hidden="true"
            className="size-4 text-destructive"
          />
        ) : null}
      </ItemActions>
    </Item>
  )
}

/** Uploads start as soon as files are added; closing doesn't stop them. */
function UploadDialog({
  open,
  onOpenChange,
  items,
  busy,
  limit,
  onAddFiles,
  onRetry,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  items: UploadItem[]
  busy: boolean
  limit?: PlanLimit
  onAddFiles: (files: File[]) => void
  onRetry: (item: UploadItem) => void
}) {
  const done = items.filter((item) => item.status === "done").length

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:max-w-lg"
        // A near miss shouldn't make the browser open the file instead.
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => event.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>Upload documents</DialogTitle>
          <DialogDescription>
            Everyone in your organization can see them in the library.
          </DialogDescription>
        </DialogHeader>
        {limit ? (
          <PlanLimitNotice limit={limit} />
        ) : (
          <DropArea onAddFiles={onAddFiles} />
        )}
        {items.length > 0 ? (
          <>
            <ItemGroup className="max-h-64 gap-2 overflow-y-auto">
              {items.map((item) => (
                <UploadRow key={item.key} item={item} onRetry={onRetry} />
              ))}
            </ItemGroup>
            <DialogFooter className="items-center sm:justify-between">
              <p role="status" className="text-muted-foreground">
                {done} of {items.length} uploaded
              </p>
              <DialogClose
                render={<Button variant={busy ? "outline" : "default"} />}
              >
                {busy ? "Continue in background" : "Done"}
              </DialogClose>
            </DialogFooter>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}

export { UploadDialog }
