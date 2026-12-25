import { ArrowRightIcon, FileIcon } from "lucide-react"
import Link from "next/link"

import { DocsyMark } from "@/components/shared/logo"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import { newChatPath } from "@/config/dashboard"
import {
  documentPartPath,
  opensInBrowser,
  partLabel,
} from "@/lib/documents/file-types"
import type { Passage } from "@/lib/documents/search"
import { makeSnippet } from "@/lib/documents/snippet"

/** Starts a chat about the documents that were found. */
function AskInstead({
  query,
  documentIds,
}: {
  query: string
  documentIds: string[]
}) {
  return (
    <Item
      variant="muted"
      className="gap-4 border-dashed border-border p-4 hover:border-brand"
      render={<Link href={newChatPath(query, documentIds)} />}
    >
      <ItemMedia>
        <DocsyMark />
      </ItemMedia>
      <ItemContent className="gap-0.5">
        <ItemTitle className="text-[15px] font-semibold">
          Ask Docsy instead of scanning results
        </ItemTitle>
        <ItemDescription>
          Get one cited answer from these documents.
        </ItemDescription>
      </ItemContent>
      <ItemActions>
        <ArrowRightIcon className="size-4 text-muted-foreground" />
      </ItemActions>
    </Item>
  )
}

/** A passage, linking to its place in the file. */
function PassageCard({ passage, query }: { passage: Passage; query: string }) {
  const { documentId, name, extension, part, content } = passage
  const place = partLabel(extension, part)

  return (
    <li>
      <a
        href={documentPartPath({ id: documentId, extension }, part)}
        target={opensInBrowser(extension) ? "_blank" : undefined}
        className="flex flex-col gap-3 rounded-xl border p-5 outline-none hover:bg-muted/40 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <span className="flex min-w-0 items-center gap-3">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
            <FileIcon aria-hidden="true" className="size-4" />
          </span>
          <span className="truncate text-[15px] font-medium">{name}</span>
          {place ? (
            <span className="shrink-0 font-mono text-xs text-muted-foreground">
              {place}
            </span>
          ) : null}
        </span>
        <span className="text-[15px] leading-relaxed wrap-anywhere">
          {makeSnippet(content, query).map(({ text, match }, index) =>
            match ? (
              <mark
                key={index}
                className="rounded-sm bg-brand/15 px-0.5 font-semibold text-foreground"
              >
                {text}
              </mark>
            ) : (
              text
            )
          )}
        </span>
      </a>
    </li>
  )
}

export { AskInstead, PassageCard }
