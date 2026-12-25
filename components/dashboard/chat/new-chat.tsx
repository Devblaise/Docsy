"use client"

import { ArrowUpFromLineIcon, FileIcon, LibraryIcon } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"

import { createChat } from "@/app/(dashboard)/dashboard/chats/actions"
import { Composer } from "@/components/dashboard/chat/composer"
import { DocumentPicker } from "@/components/dashboard/chat/document-picker"
import { useUploads } from "@/components/dashboard/library/upload-provider"
import {
  PlanLimitNotice,
  type PlanLimit,
} from "@/components/dashboard/plan-limit-notice"
import { DocsyMark } from "@/components/shared/logo"
import { Button } from "@/components/ui/button"
import { FieldError } from "@/components/ui/field"
import { Marker, MarkerContent } from "@/components/ui/marker"
import { chatPath } from "@/config/dashboard"
import type { DocumentChoice } from "@/lib/documents/queries"
import { pluralize } from "@/lib/format"

const LISTED = 4

/** Choose documents, ask the first question, and move to the chat's page. */
function NewChat({
  documents,
  initialQuestion,
  initialDocumentIds,
  limit,
}: {
  documents: DocumentChoice[]
  initialQuestion: string
  initialDocumentIds: string[]
  /** Set once the month's questions are used up. */
  limit?: PlanLimit
}) {
  const router = useRouter()
  const { openUploads } = useUploads()
  const [question, setQuestion] = useState(initialQuestion)
  const [chosenIds, setChosenIds] = useState(initialDocumentIds)
  const [picking, setPicking] = useState(false)
  const [error, setError] = useState<string>()
  const [creating, startCreating] = useTransition()

  const chosen = documents.filter(
    ({ id, status }) => status === "indexed" && chosenIds.includes(id)
  )
  const pending = documents.filter(({ status }) => status !== "indexed").length

  function send() {
    setError(undefined)
    startCreating(async () => {
      try {
        const result = await createChat({
          question,
          documentIds: chosen.map(({ id }) => id),
        })
        if ("error" in result) setError(result.error)
        else router.push(chatPath(result.id))
      } catch {
        setError("Something went wrong. Please try again.")
      }
    })
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-4 pt-10 pb-6 sm:px-6">
      <div className="m-auto flex w-full max-w-md flex-col items-center gap-6 text-center">
        <DocsyMark />
        {chosen.length === 0 ? (
          <>
            <div className="flex flex-col gap-2">
              <h2 className="text-xl font-semibold tracking-tight">
                Add documents to start
              </h2>
              <p className="text-muted-foreground">
                Docsy only answers from sources you provide, and cites them.
                Choose at least one document to begin.
              </p>
            </div>
            <button
              type="button"
              onClick={openUploads}
              className="flex w-full cursor-pointer flex-col items-center gap-1 rounded-xl border border-dashed bg-muted/50 px-4 py-8 outline-none hover:border-brand focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <ArrowUpFromLineIcon
                aria-hidden="true"
                className="mb-3 size-6 text-muted-foreground"
              />
              <span className="text-[15px] font-semibold">Upload files</span>
              <span className="text-sm text-muted-foreground">
                PDF, Word, slides, spreadsheets, text
              </span>
            </button>
            <Marker variant="separator">
              <MarkerContent>OR</MarkerContent>
            </Marker>
            <Button
              variant="outline"
              size="lg"
              className="h-10 w-full"
              onClick={() => setPicking(true)}
            >
              <LibraryIcon data-icon="inline-start" />
              Choose from Library
            </Button>
          </>
        ) : (
          <>
            <h2 className="text-xl font-semibold tracking-tight">
              What do you want to know?
            </h2>
            <ul className="flex w-full flex-col gap-2 text-left text-sm">
              {chosen.slice(0, LISTED).map(({ id, name }) => (
                <li
                  key={id}
                  className="flex items-center gap-2.5 rounded-lg border px-3 py-2"
                >
                  <FileIcon
                    aria-hidden="true"
                    className="size-4 shrink-0 text-muted-foreground"
                  />
                  <span className="truncate">{name}</span>
                </li>
              ))}
            </ul>
            <Button variant="outline" onClick={() => setPicking(true)}>
              {chosen.length > LISTED
                ? `And ${chosen.length - LISTED} more · Change`
                : "Change documents"}
            </Button>
          </>
        )}
        {pending > 0 ? (
          <p role="status" className="text-sm text-muted-foreground">
            {pluralize(pending, "document")} still being indexed. You can choose{" "}
            {pending === 1 ? "it" : "them"} when that&apos;s done.
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-2">
        {limit ? <PlanLimitNotice limit={limit} /> : null}
        {error ? <FieldError>{error}</FieldError> : null}
        <Composer
          value={question}
          onValueChange={setQuestion}
          onSend={send}
          busy={creating}
          blocked={limit !== undefined}
          documentCount={chosen.length}
          onChooseDocuments={() => setPicking(true)}
          placeholder={
            chosen.length > 0
              ? "Ask about your documents…"
              : "Add a document to ask your first question…"
          }
        />
      </div>

      <DocumentPicker
        open={picking}
        onOpenChange={setPicking}
        documents={documents}
        selected={chosen.map(({ id }) => id)}
        onConfirm={(ids) => {
          setChosenIds(ids)
          return undefined
        }}
      />
    </div>
  )
}

export { NewChat }
