"use client"

import { useRouter } from "next/navigation"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"

import { renumberCitations } from "@/lib/chat/citations"
import type { AnswerEvent, ChatMessage, Citation } from "@/lib/chat/types"

const CONNECTION_LOST = "The connection was lost. Please try again."

type Progress = {
  text: string
  passages: Omit<Citation, "number">[]
}

const NOTHING_YET: Progress = { text: "", passages: [] }

async function* readEvents(body: ReadableStream<Uint8Array<ArrayBuffer>>) {
  const reader = body.pipeThrough(new TextDecoderStream()).getReader()
  let buffer = ""
  for (;;) {
    const { done, value } = await reader.read()
    if (done) return
    buffer += value
    const lines = buffer.split("\n")
    buffer = lines.pop() ?? ""
    for (const line of lines) if (line) yield JSON.parse(line) as AnswerEvent
  }
}

/** A chat's messages, and the answer being written, if any. */
export function useAnswer(chatId: string, initial: ChatMessage[]) {
  const router = useRouter()
  const [messages, setMessages] = useState(initial)
  const [progress, setProgress] = useState<Progress | null>(null)
  const [error, setError] = useState<string>()
  const running = useRef(false)

  /** Asks a new question, or the last one again. False if it was refused. */
  const ask = useCallback(
    async (question?: string) => {
      if (running.current) return false
      running.current = true
      setError(undefined)
      setProgress(NOTHING_YET)
      const draft: ChatMessage | null =
        question === undefined
          ? null
          : {
              id: crypto.randomUUID(),
              role: "user",
              content: question,
              helpful: null,
              citations: [],
            }
      if (draft) setMessages((current) => [...current, draft])

      let accepted = false
      try {
        const response = await fetch(`/api/chats/${chatId}/answer`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question }),
        })
        if (!response.ok || !response.body) {
          const body = await response.json().catch(() => null)
          // It wasn't saved, so it goes back in the box.
          if (draft) setMessages((all) => all.filter((m) => m !== draft))
          setError(body?.error ?? "Something went wrong. Please try again.")
          return false
        }
        accepted = true

        let finished = false
        for await (const event of readEvents(response.body)) {
          if (event.type === "passages") {
            setProgress({ text: "", passages: event.passages })
          } else if (event.type === "text") {
            setProgress((current) => ({
              passages: current?.passages ?? [],
              text: (current?.text ?? "") + event.text,
            }))
          } else {
            finished = true
            if (event.type === "error") setError(event.error)
            else setMessages((current) => [...current, event.message])
          }
        }
        if (!finished) setError(CONNECTION_LOST)
        // The sidebar and the home page list chats by last use.
        router.refresh()
        return true
      } catch (failure) {
        console.error("[chat] couldn't read the answer", failure)
        if (draft && !accepted) {
          setMessages((all) => all.filter((m) => m !== draft))
        }
        setError(CONNECTION_LOST)
        return accepted
      } finally {
        running.current = false
        setProgress(null)
      }
    },
    [chatId, router]
  )

  // A new chat arrives with its first question waiting. So does one that was
  // closed before its answer was saved.
  const unanswered = initial.at(-1)?.role === "user"
  const started = useRef(false)
  useEffect(() => {
    if (!unanswered || started.current) return
    started.current = true
    void ask()
  }, [unanswered, ask])

  const partial = useMemo(() => {
    if (!progress) return null
    const { text, cited } = renumberCitations(
      progress.text,
      progress.passages.length
    )
    const citations = cited.map((passage, index) => ({
      ...progress.passages[passage - 1],
      number: index + 1,
    }))
    return { text, citations }
  }, [progress])

  return { messages, partial, error, ask, setMessages }
}
