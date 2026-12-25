import type { DocumentStatus } from "@/lib/generated/prisma/enums"
import { cn } from "@/lib/utils"

const statuses: Record<DocumentStatus, { label: string; className: string }> = {
  uploading: { label: "Uploading…", className: "text-muted-foreground" },
  queued: { label: "Queued", className: "text-muted-foreground" },
  indexing: { label: "Indexing…", className: "text-muted-foreground" },
  indexed: { label: "Indexed", className: "text-brand" },
  failed: { label: "Failed", className: "text-destructive" },
}

/** Coloured dot and label, as in the library and on the home page. */
function DocumentStatusLabel({ status }: { status: DocumentStatus }) {
  const { label, className } = statuses[status]

  return (
    <span
      className={cn(
        "flex items-center gap-1.5 font-mono text-xs whitespace-nowrap",
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "size-1.5 rounded-full bg-current",
          status === "indexing" && "animate-pulse motion-reduce:animate-none"
        )}
      />
      {label}
    </span>
  )
}

export { DocumentStatusLabel }
