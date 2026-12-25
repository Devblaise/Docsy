import { ExternalLinkIcon, FileIcon, XIcon } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import type { Citation } from "@/lib/chat/types"
import {
  documentPartPath,
  opensInBrowser,
  partLabel,
} from "@/lib/documents/file-types"
import { cn } from "@/lib/utils"

/** The passage behind a citation. Shown beside the chat, or in a sheet. */
function SourceReader({
  citation,
  onClose,
}: {
  citation: Citation
  /** Left out in the sheet, which has its own close button. */
  onClose?: () => void
}) {
  const { number, documentId, name, extension, part, content } = citation
  const place = partLabel(extension, part)

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-12 shrink-0 items-center gap-3 border-b px-5">
        <h2 className="font-mono text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          Source reader
        </h2>
        <span className="rounded-md border border-brand px-1.5 font-mono text-xs font-semibold text-brand">
          [{number}]
        </span>
        {onClose ? (
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Close source reader"
            className="ml-auto"
            onClick={onClose}
          >
            <XIcon />
          </Button>
        ) : null}
      </div>
      <div className="flex shrink-0 items-center gap-2.5 border-b px-5 py-3 text-sm">
        <FileIcon
          aria-hidden="true"
          className="size-4 shrink-0 text-muted-foreground"
        />
        <span className="truncate font-medium">{name}</span>
        {place ? (
          <span className="ml-auto shrink-0 font-mono text-xs text-muted-foreground">
            {place}
          </span>
        ) : null}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-5">
        <blockquote className="rounded-r-lg border-l-3 border-brand bg-brand/15 px-4 py-3 text-sm leading-relaxed wrap-anywhere whitespace-pre-line">
          {content}
        </blockquote>
      </div>
      <div className="shrink-0 border-t p-4">
        <a
          href={documentPartPath({ id: documentId, extension }, part)}
          target={opensInBrowser(extension) ? "_blank" : undefined}
          className={cn(
            buttonVariants({ variant: "outline", size: "lg" }),
            "w-full"
          )}
        >
          <ExternalLinkIcon data-icon="inline-start" />
          {opensInBrowser(extension)
            ? "Open full document"
            : "Download full document"}
        </a>
      </div>
    </div>
  )
}

export { SourceReader }
