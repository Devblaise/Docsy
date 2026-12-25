"use client"

import { CheckIcon, CopyIcon, ThumbsDownIcon, ThumbsUpIcon } from "lucide-react"
import { useState } from "react"

import { rateAnswer } from "@/app/(dashboard)/dashboard/chats/actions"
import { AnswerText } from "@/components/dashboard/chat/answer-text"
import { DocsyMark } from "@/components/shared/logo"
import { TypingIndicator } from "@/components/shared/typing-indicator"
import { Button } from "@/components/ui/button"
import { Message, MessageContent } from "@/components/ui/message"
import type { ChatMessage, Citation } from "@/lib/chat/types"
import { partLabel } from "@/lib/documents/file-types"

function Sources({
  citations,
  selected,
  onSelect,
}: {
  citations: Citation[]
  selected: Citation | null
  onSelect: (citation: Citation) => void
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 border-t pt-3">
      <span className="font-mono text-xs tracking-wider text-muted-foreground uppercase">
        Sources
      </span>
      {citations.map((citation) => {
        const { number, name, extension, part } = citation
        const place = partLabel(extension, part)
        return (
          <Button
            key={number}
            variant="outline"
            size="sm"
            aria-pressed={selected === citation}
            onClick={() => onSelect(citation)}
            className="max-w-full aria-pressed:border-brand"
          >
            <span className="font-mono text-brand">[{number}]</span>
            <span className="truncate">{name}</span>
            {place ? <span className="shrink-0">· {place}</span> : null}
          </Button>
        )
      })}
    </div>
  )
}

function AnswerActions({ message }: { message: ChatMessage }) {
  const [copied, setCopied] = useState(false)
  const [helpful, setHelpful] = useState(message.helpful)

  async function copy() {
    try {
      await navigator.clipboard.writeText(message.content)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // The browser refused; the text can still be selected.
    }
  }

  async function rate(value: boolean) {
    const previous = helpful
    const next = helpful === value ? null : value
    setHelpful(next)
    const failed = await rateAnswer(message.id, next).then(
      (result) => Boolean(result.error),
      () => true
    )
    if (failed) setHelpful(previous)
  }

  const className = "text-muted-foreground aria-pressed:text-brand"
  return (
    <div className="flex gap-1.5">
      <Button
        variant="outline"
        size="icon-sm"
        aria-label={copied ? "Copied" : "Copy answer"}
        className={className}
        onClick={copy}
      >
        {copied ? <CheckIcon /> : <CopyIcon />}
      </Button>
      <Button
        variant="outline"
        size="icon-sm"
        aria-label="Good answer"
        aria-pressed={helpful === true}
        className={className}
        onClick={() => rate(true)}
      >
        <ThumbsUpIcon />
      </Button>
      <Button
        variant="outline"
        size="icon-sm"
        aria-label="Bad answer"
        aria-pressed={helpful === false}
        className={className}
        onClick={() => rate(false)}
      >
        <ThumbsDownIcon />
      </Button>
    </div>
  )
}

/** Docsy's side of the chat: a saved answer, or one still being written. */
function Answer({
  text,
  citations,
  message,
  selected,
  onSelect,
}: {
  text: string
  citations: Citation[]
  /** Once it's saved. */
  message?: ChatMessage
  selected: Citation | null
  onSelect: (citation: Citation) => void
}) {
  return (
    <Message>
      <MessageContent className="gap-3">
        <div className="flex items-center gap-2">
          <DocsyMark className="size-5 gap-0.5 rounded-md px-1 *:h-0.5 *:max-w-full" />
          <span className="font-mono text-xs tracking-wider text-muted-foreground uppercase">
            Docsy
          </span>
        </div>
        {text ? (
          <AnswerText
            text={text}
            citations={citations}
            selected={selected}
            onSelect={onSelect}
          />
        ) : (
          <TypingIndicator label="Docsy is reading your documents" />
        )}
        {citations.length > 0 ? (
          <Sources
            citations={citations}
            selected={selected}
            onSelect={onSelect}
          />
        ) : null}
        {message ? <AnswerActions message={message} /> : null}
      </MessageContent>
    </Message>
  )
}

export { Answer }
