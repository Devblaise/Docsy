"use client"

import { memo } from "react"
import Markdown from "react-markdown"
import remarkGfm from "remark-gfm"

import type { Citation } from "@/lib/chat/types"
import { partLabel } from "@/lib/documents/file-types"
import { cn } from "@/lib/utils"

const LINK_PREFIX = "#cite-"

/** `[1]` becomes a Markdown link, which is then drawn as a button. */
function linkCitations(text: string) {
  return text.replace(/\[(\d+)\](?!\()/g, `[$1](${LINK_PREFIX}$1)`)
}

/**
 * An answer's Markdown. Text comes from a model that read other people's
 * files, so HTML, images and links to elsewhere are never rendered.
 */
const AnswerText = memo(function AnswerText({
  text,
  citations,
  selected,
  onSelect,
}: {
  text: string
  citations: Citation[]
  selected: Citation | null
  onSelect: (citation: Citation) => void
}) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-col gap-3 text-[15px] leading-relaxed wrap-anywhere",
        "[&_h1]:font-semibold [&_h2]:font-semibold [&_h3]:font-semibold [&_h4]:font-semibold",
        "[&_li]:my-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5",
        "[&_blockquote]:border-l-2 [&_blockquote]:pl-3 [&_blockquote]:text-muted-foreground",
        "[&_code]:rounded-sm [&_code]:bg-muted [&_code]:px-1 [&_code]:font-mono [&_code]:text-[13px]",
        "[&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-muted [&_pre]:p-3",
        "[&_td]:border [&_td]:px-3 [&_td]:py-1.5 [&_th]:border [&_th]:bg-muted/60 [&_th]:px-3 [&_th]:py-1.5 [&_th]:text-left",
        // The cited key fact, highlighted as in the mockup.
        "[&_strong]:font-semibold [&_strong:has(+[data-citation])]:rounded-sm [&_strong:has(+[data-citation])]:bg-brand/15 [&_strong:has(+[data-citation])]:px-1"
      )}
    >
      <Markdown
        remarkPlugins={[remarkGfm]}
        disallowedElements={["img"]}
        components={{
          table: ({ children }) => (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">{children}</table>
            </div>
          ),
          a: ({ href, children }) => {
            if (!href?.startsWith(LINK_PREFIX)) return <>{children}</>
            const number = Number(href.slice(LINK_PREFIX.length))
            const citation = citations.find((c) => c.number === number)
            if (!citation) {
              return (
                <sup
                  data-citation=""
                  title="This document was deleted"
                  className="font-mono text-muted-foreground"
                >
                  [{number}]
                </sup>
              )
            }
            const { name, extension, part } = citation
            const place = partLabel(extension, part)
            return (
              <sup data-citation="">
                <button
                  type="button"
                  aria-label={`Source ${number}: ${name}${place ? `, ${place}` : ""}`}
                  aria-pressed={selected === citation}
                  onClick={() => onSelect(citation)}
                  // <sup> has no line height, which would leave nothing to click.
                  className="cursor-pointer rounded-sm px-px font-mono leading-4 font-semibold text-brand outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:bg-brand/15"
                >
                  [{number}]
                </button>
              </sup>
            )
          },
        }}
      >
        {linkCitations(text)}
      </Markdown>
    </div>
  )
})

export { AnswerText }
