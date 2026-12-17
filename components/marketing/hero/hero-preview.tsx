import { CheckIcon, FileTextIcon } from "lucide-react"

import { TypingIndicator } from "@/components/shared/typing-indicator"
import { Kbd } from "@/components/ui/kbd"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

/** Static mock of the Docsy chat window shown beside the hero copy. */
function HeroPreview({ className }: { className?: string }) {
  return (
    <figure
      aria-label="Docsy answering a question about a vendor agreement, with the cited passage shown beside the answer"
      className={cn(
        "overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-2xl shadow-black/10 dark:shadow-black/60",
        className
      )}
    >
      <WindowBar />
      <div className="grid sm:grid-cols-[1.15fr_1fr]">
        <ChatPane />
        <SourcePane />
      </div>
    </figure>
  )
}

function WindowBar() {
  return (
    <div className="flex h-12 items-center gap-3 border-b bg-muted/40 px-4">
      <div className="flex gap-1.5" aria-hidden="true">
        {[0, 1, 2].map((dot) => (
          <span
            key={dot}
            className="size-2.5 rounded-full bg-muted-foreground/25"
          />
        ))}
      </div>
      <div className="flex min-w-0 items-center gap-1.5 font-mono text-xs text-muted-foreground">
        <FileTextIcon className="size-3.5 shrink-0" aria-hidden="true" />
        <span className="truncate">Q3_Vendor_Agreement.pdf</span>
      </div>
      <span className="ml-auto shrink-0 rounded-md border bg-background px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
        3 docs indexed
      </span>
    </div>
  )
}

function Citation({ n }: { n: number }) {
  return (
    <sup className="ml-0.5 font-mono text-[0.7em] font-semibold text-brand">
      [{n}]
    </sup>
  )
}

function ChatPane() {
  return (
    <div className="flex flex-col gap-4 p-5">
      <p className="ml-auto max-w-[85%] rounded-2xl border bg-muted px-4 py-2.5 text-sm">
        What&apos;s the termination notice period?
      </p>

      <div className="flex flex-col gap-2.5">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="flex size-5 items-center justify-center rounded-md bg-foreground"
          >
            <span className="h-[3px] w-2.5 rounded-full bg-amber-400" />
          </span>
          <span className="font-mono text-xs tracking-wider text-muted-foreground">
            DOCSY
          </span>
        </div>

        <p className="text-sm leading-7">
          Either party may terminate with{" "}
          <mark className="rounded-sm bg-brand/15 px-1 py-0.5 font-semibold text-foreground">
            60 days&apos; written notice
          </mark>
          <Citation n={1} />, and immediately for a material breach that is
          uncured after 30 days
          <Citation n={2} />.
        </p>

        <p className="flex items-center gap-1.5 text-xs text-brand">
          <CheckIcon className="size-3.5" aria-hidden="true" />
          Verify in source
        </p>
      </div>

      <TypingIndicator label="Docsy is typing" className="mt-1" />

      <div className="flex h-11 items-center justify-between rounded-xl border bg-background px-3.5 text-sm text-muted-foreground">
        <span className="truncate">Ask about your documents…</span>
        <Kbd className="border">⌘K</Kbd>
      </div>
    </div>
  )
}

function SourcePane() {
  return (
    <div className="hidden flex-col gap-4 border-l bg-muted/30 p-5 sm:flex">
      <div className="flex items-center justify-between font-mono text-xs tracking-wider text-muted-foreground">
        <span>SOURCE · P.12</span>
        <span className="rounded-md border border-brand px-1.5 font-semibold text-brand">
          [1]
        </span>
      </div>

      <TextLines widths={["w-11/12", "w-2/3"]} />

      <blockquote className="rounded-r-md border-l-2 border-brand bg-brand/15 px-3.5 py-3 text-xs leading-6">
        &ldquo;…may be terminated by either party upon{" "}
        <strong>sixty (60) days&apos; prior written notice</strong> delivered to
        the address of record…&rdquo;
      </blockquote>

      <TextLines widths={["w-5/6", "w-2/3", "w-3/4", "w-2/5"]} />
    </div>
  )
}

/** Placeholder lines standing in for the rest of the page's text. */
function TextLines({ widths }: { widths: string[] }) {
  return (
    <div className="flex flex-col gap-2.5" aria-hidden="true">
      {widths.map((width, i) => (
        <Skeleton key={i} className={cn("h-2 animate-none", width)} />
      ))}
    </div>
  )
}

export { HeroPreview }
