import "server-only"

import type { ChatOwner } from "@/lib/chat/queries"
import { MAX_QUESTION_LENGTH } from "@/lib/chat/types"
import { db } from "@/lib/db"

/** Everyone shares the AI service's limits, so nobody can use them all up. */
const QUESTIONS_PER_MINUTE = 10

/** Checks a question someone typed. Returns it cleaned, or why it can't be. */
export async function checkQuestion(
  { userId }: ChatOwner,
  input: unknown
): Promise<{ question: string } | { error: string }> {
  // Postgres text can't hold NUL.
  const question = String(input ?? "")
    .replaceAll("\0", "")
    .trim()
    .toWellFormed()
  if (!question) return { error: "Type a question first." }
  if (question.length > MAX_QUESTION_LENGTH) {
    return { error: `Keep it under ${MAX_QUESTION_LENGTH} characters.` }
  }
  const recent = await db.chatMessage.count({
    where: {
      role: "user",
      chat: { userId },
      createdAt: { gt: new Date(Date.now() - 60_000) },
    },
  })
  if (recent >= QUESTIONS_PER_MINUTE) {
    return { error: "That's a lot of questions. Wait a minute and try again." }
  }
  return { question }
}
