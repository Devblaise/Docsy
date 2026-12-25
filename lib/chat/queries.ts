import "server-only"

import type { ChatMessage } from "@/lib/chat/types"
import { db } from "@/lib/db"
import type { Prisma } from "@/lib/generated/prisma/client"

export const CHATS_PAGE_SIZE = 20

/** Chats are private: every query needs both ids. */
export type ChatOwner = { userId: string; organizationId: string }

const messageSelect = {
  id: true,
  role: true,
  content: true,
  helpful: true,
  citations: {
    orderBy: { number: "asc" },
    select: {
      number: true,
      documentId: true,
      part: true,
      content: true,
      document: { select: { name: true, extension: true } },
    },
  },
} satisfies Prisma.ChatMessageSelect

function toMessage({
  citations,
  ...message
}: Prisma.ChatMessageGetPayload<{
  select: typeof messageSelect
}>): ChatMessage {
  return {
    ...message,
    citations: citations.map(({ document, ...citation }) => ({
      ...citation,
      ...document,
    })),
  }
}

export async function getChat(owner: ChatOwner, id: string) {
  const chat = await db.chat.findFirst({
    where: { id, ...owner },
    select: {
      id: true,
      title: true,
      documents: { select: { documentId: true } },
      messages: { orderBy: { createdAt: "asc" }, select: messageSelect },
    },
  })
  if (!chat) return null
  return {
    ...chat,
    documentIds: chat.documents.map(({ documentId }) => documentId),
    messages: chat.messages.map(toMessage),
  }
}

/** The saved answer to a question, if there is one. */
export async function getAnswer(questionId: string) {
  const message = await db.chatMessage.findUnique({
    where: { replyToId: questionId },
    select: messageSelect,
  })
  return message && toMessage(message)
}

export function countChats(owner: ChatOwner) {
  return db.chat.count({ where: owner })
}

/** Most recently used first, with the start of the last answer. */
export async function getChats(
  owner: ChatOwner,
  { skip = 0, take }: { skip?: number; take: number }
) {
  const chats = await db.chat.findMany({
    where: owner,
    orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
    skip,
    take,
    select: {
      id: true,
      title: true,
      updatedAt: true,
      messages: {
        where: { role: "assistant" },
        orderBy: { createdAt: "desc" },
        take: 1,
        select: { content: true },
      },
    },
  })
  return chats.map(({ messages, ...chat }) => ({
    ...chat,
    preview: messages[0] ? plainText(messages[0].content) : "No answer yet",
  }))
}

export type ChatSummary = Awaited<ReturnType<typeof getChats>>[number]

/** Markdown and citations off, for a one-line preview. */
function plainText(markdown: string) {
  return markdown
    .replace(/\s*\[\d+\]/g, "")
    .replace(/^\s*[-+] /gm, "")
    .replace(/[*_`#>|]+/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 160)
}

/** Everyone's questions in the organization since the 1st, in UTC. */
export function countQuestionsThisMonth(organizationId: string) {
  const now = new Date()
  return db.chatMessage.count({
    where: {
      role: "user",
      chat: { organizationId },
      createdAt: {
        gte: new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)),
      },
    },
  })
}
