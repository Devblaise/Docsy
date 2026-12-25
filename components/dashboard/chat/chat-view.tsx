"use client"

import { RotateCwIcon } from "lucide-react"
import { useCallback, useState } from "react"

import { setChatDocuments } from "@/app/(dashboard)/dashboard/chats/actions"
import { Answer } from "@/components/dashboard/chat/answer"
import { Composer } from "@/components/dashboard/chat/composer"
import { DocumentPicker } from "@/components/dashboard/chat/document-picker"
import { SourceReader } from "@/components/dashboard/chat/source-reader"
import { useAnswer } from "@/components/dashboard/chat/use-answer"
import {
  PlanLimitNotice,
  type PlanLimit,
} from "@/components/dashboard/plan-limit-notice"
import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { Button } from "@/components/ui/button"
import { FieldError } from "@/components/ui/field"
import { Message, MessageContent } from "@/components/ui/message"
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet"
import type { ChatMessage, Citation } from "@/lib/chat/types"
import type { DocumentChoice } from "@/lib/documents/queries"

/** Tailwind's `lg`: from here on, sources open beside the chat. */
const WIDE = "(min-width: 64rem)"

/** One conversation. Render it with the chat's id as `key`. */
function ChatView({
  chatId,
  initialMessages,
  documents,
  documentIds,
  limit,
}: {
  chatId: string
  initialMessages: ChatMessage[]
  documents: DocumentChoice[]
  documentIds: string[]
  /** Set once the month's questions are used up. */
  limit?: PlanLimit
}) {
  const { messages, partial, error, ask } = useAnswer(chatId, initialMessages)
  const [question, setQuestion] = useState("")
  const [picking, setPicking] = useState(false)
  const [source, setSource] = useState<Citation | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)

  const selectSource = useCallback((citation: Citation) => {
    setSource(citation)
    if (!window.matchMedia(WIDE).matches) setSheetOpen(true)
  }, [])

  async function send() {
    const asked = question.trim()
    setQuestion("")
    if (!(await ask(asked))) setQuestion((typed) => typed || asked)
  }

  const canRetry = !partial && messages.at(-1)?.role === "user"

  return (
    <div className="flex h-[calc(100svh-4rem)] min-h-0">
      <div className="flex min-w-0 flex-1 flex-col">
        <MessageScrollerProvider autoScroll defaultScrollPosition="end">
          <MessageScroller className="flex-1">
            <MessageScrollerViewport>
              <MessageScrollerContent className="mx-auto w-full max-w-3xl gap-8 px-4 py-8 sm:px-6">
                {messages.map((message) => (
                  <MessageScrollerItem
                    key={message.id}
                    messageId={message.id}
                    scrollAnchor={message.role === "user"}
                  >
                    {message.role === "user" ? (
                      <Message align="end">
                        <MessageContent>
                          <Bubble variant="muted" align="end">
                            <BubbleContent className="px-4 py-2.5 text-[15px] whitespace-pre-line">
                              {message.content}
                            </BubbleContent>
                          </Bubble>
                        </MessageContent>
                      </Message>
                    ) : (
                      <Answer
                        text={message.content}
                        citations={message.citations}
                        message={message}
                        selected={source}
                        onSelect={selectSource}
                      />
                    )}
                  </MessageScrollerItem>
                ))}
                {partial ? (
                  <MessageScrollerItem messageId="partial">
                    <Answer
                      text={partial.text}
                      citations={partial.citations}
                      selected={source}
                      onSelect={selectSource}
                    />
                  </MessageScrollerItem>
                ) : null}
                {canRetry ? (
                  <MessageScrollerItem messageId="retry">
                    <Button variant="outline" onClick={() => ask()}>
                      <RotateCwIcon data-icon="inline-start" />
                      Try again
                    </Button>
                  </MessageScrollerItem>
                ) : null}
              </MessageScrollerContent>
            </MessageScrollerViewport>
            <MessageScrollerButton />
          </MessageScroller>
        </MessageScrollerProvider>

        <div className="mx-auto flex w-full max-w-3xl shrink-0 flex-col gap-2 px-4 pt-2 pb-4 sm:px-6">
          {limit ? <PlanLimitNotice limit={limit} /> : null}
          {error ? <FieldError>{error}</FieldError> : null}
          {documentIds.length === 0 ? (
            <Button variant="outline" onClick={() => setPicking(true)}>
              This chat&apos;s documents were deleted. Choose others
            </Button>
          ) : null}
          <Composer
            value={question}
            onValueChange={setQuestion}
            onSend={send}
            busy={partial !== null}
            blocked={limit !== undefined}
            documentCount={documentIds.length}
            onChooseDocuments={() => setPicking(true)}
            placeholder="Ask a follow-up about your documents…"
          />
        </div>
      </div>

      {source ? (
        <aside
          aria-label="Source reader"
          className="hidden w-96 shrink-0 border-l bg-muted/30 lg:block"
        >
          <SourceReader citation={source} onClose={() => setSource(null)} />
        </aside>
      ) : null}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent className="gap-0 data-[side=right]:w-full">
          <SheetTitle className="sr-only">Source</SheetTitle>
          <SheetDescription className="sr-only">
            The passage this answer cites.
          </SheetDescription>
          {source ? <SourceReader citation={source} /> : null}
        </SheetContent>
      </Sheet>

      <DocumentPicker
        open={picking}
        onOpenChange={setPicking}
        documents={documents}
        selected={documentIds}
        onConfirm={async (ids) => {
          try {
            return (await setChatDocuments(chatId, ids)).error
          } catch {
            return "Something went wrong. Please try again."
          }
        }}
      />
    </div>
  )
}

export { ChatView }
