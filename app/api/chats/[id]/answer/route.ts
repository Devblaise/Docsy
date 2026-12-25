import { after, type NextRequest } from "next/server"

import { getActiveOrganization } from "@/lib/auth/organization"
import { getSession } from "@/lib/auth/session"
import { saveQuestion } from "@/lib/billing/usage"
import { answerQuestion, HISTORY_MESSAGES } from "@/lib/chat/answer"
import { getAnswer } from "@/lib/chat/queries"
import { checkQuestion } from "@/lib/chat/questions"
import type { AnswerEvent } from "@/lib/chat/types"
import { db } from "@/lib/db"

// Seconds. Above the time limits in lib/ai.
export const maxDuration = 300

function refuse(status: number, error: string) {
  return Response.json({ error }, { status })
}

/**
 * Answers a question and streams it as it's written: one AnswerEvent per
 * line. With `question` in the body it's added to the chat first; without,
 * the chat's last question is answered.
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession()
  if (!session) return refuse(401, "Your session ended. Sign in again.")
  const organization = await getActiveOrganization(
    session.user.id,
    session.session.activeOrganizationId
  )
  if (!organization) return refuse(403, "You're not in an organization.")

  const { id } = await params
  const owner = { userId: session.user.id, organizationId: organization.id }
  const chat = await db.chat.findFirst({
    where: { id, ...owner },
    select: {
      id: true,
      documents: {
        where: { document: { status: "indexed" } },
        select: { documentId: true },
      },
      messages: {
        orderBy: { createdAt: "desc" },
        take: HISTORY_MESSAGES + 1,
        select: { id: true, role: true, content: true },
      },
    },
  })
  if (!chat) return refuse(404, "This chat was deleted.")

  const history = chat.messages.reverse()
  const body = await request.json().catch(() => null)
  let question: { id: string; content: string }

  if (body?.question !== undefined) {
    if (chat.documents.length === 0) {
      return refuse(400, "Add a document to this chat first.")
    }
    const checked = await checkQuestion(owner, body.question)
    if ("error" in checked) return refuse(400, checked.error)
    const result = await saveQuestion(owner.organizationId, async (tx) => {
      await tx.chat.update({
        where: { id: chat.id },
        data: { updatedAt: new Date() },
      })
      return tx.chatMessage.create({
        data: { chatId: chat.id, role: "user", content: checked.question },
        select: { id: true, content: true },
      })
    })
    if ("error" in result) return refuse(403, result.error)
    question = result.saved
  } else {
    const last = history.pop()
    if (!last) return refuse(400, "Type a question first.")
    if (last.role === "assistant") {
      // Already answered, in another tab or before this page was reopened.
      const previous = history.at(-1)
      const message = previous && (await getAnswer(previous.id))
      if (!message) return refuse(400, "Type a question first.")
      return new Response(`${JSON.stringify({ type: "done", message })}\n`)
    }
    if (chat.documents.length === 0) {
      return refuse(400, "Add a document to this chat first.")
    }
    question = last
  }

  const encoder = new TextEncoder()
  let working: Promise<void> | undefined
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      let open = true
      const send = (event: AnswerEvent) => {
        if (!open) return
        try {
          controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`))
        } catch {
          open = false // The reader left; the answer is still saved.
        }
      }
      working = answerQuestion(
        {
          ...question,
          chatId: chat.id,
          organizationId: organization.id,
          documentIds: chat.documents.map(({ documentId }) => documentId),
          history,
        },
        send
      ).then(() => {
        if (open) controller.close()
      })
      working.catch(() => {}) // Closed by the reader in the meantime.
    },
  })
  // Finishes and saves the answer even if the page is closed.
  after(() => working)

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store, no-transform",
      "X-Accel-Buffering": "no",
    },
  })
}
