"use client"

import { ArrowRightIcon, LayersIcon } from "lucide-react"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "@/components/ui/input-group"
import { Spinner } from "@/components/ui/spinner"
import { MAX_QUESTION_LENGTH } from "@/lib/chat/types"
import { pluralize } from "@/lib/format"

/** Where questions are typed. Enter sends, Shift+Enter adds a line. */
function Composer({
  value,
  onValueChange,
  onSend,
  busy,
  blocked = false,
  documentCount,
  onChooseDocuments,
  placeholder,
}: {
  value: string
  onValueChange: (value: string) => void
  onSend: () => void
  busy: boolean
  /** Nothing can be sent, e.g. at the plan's limit. */
  blocked?: boolean
  documentCount: number
  onChooseDocuments: () => void
  placeholder: string
}) {
  const canSend = !busy && !blocked && documentCount > 0 && value.trim() !== ""

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        if (canSend) onSend()
      }}
      className="flex flex-col gap-2"
    >
      <InputGroup className="rounded-xl bg-background shadow-sm">
        <InputGroupTextarea
          value={value}
          onChange={(event) => onValueChange(event.target.value)}
          onKeyDown={(event) => {
            if (
              event.key === "Enter" &&
              !event.shiftKey &&
              // Enter also picks a suggestion when typing e.g. Japanese.
              !event.nativeEvent.isComposing
            ) {
              event.preventDefault()
              if (canSend) onSend()
            }
          }}
          disabled={documentCount === 0}
          maxLength={MAX_QUESTION_LENGTH}
          placeholder={placeholder}
          aria-label="Your question"
          className="max-h-48 min-h-12 px-4 pt-3 text-[15px] md:text-[15px]"
        />
        <InputGroupAddon align="block-end" className="px-3 pb-3">
          {documentCount > 0 ? (
            <InputGroupButton
              variant="outline"
              size="sm"
              onClick={onChooseDocuments}
            >
              <LayersIcon data-icon="inline-start" />
              {pluralize(documentCount, "document")}
            </InputGroupButton>
          ) : null}
          <InputGroupButton
            type="submit"
            variant="default"
            size="icon-sm"
            aria-label="Send"
            // Not `disabled`: that would grey out the whole box.
            aria-disabled={!canSend}
            className="ml-auto aria-disabled:cursor-default aria-disabled:opacity-40"
          >
            {busy ? <Spinner /> : <ArrowRightIcon />}
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <p className="text-center text-xs text-muted-foreground">
        Docsy answers only from your documents. Check the sources for anything
        important.
      </p>
    </form>
  )
}

export { Composer }
