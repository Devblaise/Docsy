export const MAX_QUESTION_LENGTH = 2000

export type Citation = {
  /** The number shown in the answer, from 1. */
  number: number
  documentId: string
  name: string
  extension: string
  part: number | null
  content: string
}

export type ChatMessage = {
  id: string
  role: "user" | "assistant"
  content: string
  helpful: boolean | null
  citations: Citation[]
}

/** What /api/chats/[id]/answer sends, one JSON object per line. */
export type AnswerEvent =
  /** The passages the model was given; it cites them by position, from 1. */
  | { type: "passages"; passages: Omit<Citation, "number">[] }
  | { type: "text"; text: string }
  /** Saved: replaces what was streamed. */
  | { type: "done"; message: ChatMessage }
  | { type: "error"; error: string }
