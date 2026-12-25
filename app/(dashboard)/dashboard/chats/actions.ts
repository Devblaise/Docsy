"use server"

import { revalidatePath } from "next/cache"

import { dashboardPaths } from "@/config/dashboard"
import { requireOrganization } from "@/lib/auth/organization"
import { saveQuestion } from "@/lib/billing/usage"
import type { ChatOwner } from "@/lib/chat/queries"
import { checkQuestion } from "@/lib/chat/questions"
import { db } from "@/lib/db"

export type ChatActionResult = { error?: string }

const FALLBACK = "Something went wrong. Please try again."
const NO_DOCUMENTS = "Choose at least one indexed document."
const MAX_TITLE_LENGTH = 80

async function requireOwner(): Promise<ChatOwner> {
  const { user, organization } = await requireOrganization(dashboardPaths.chats)
  return { userId: user.id, organizationId: organization.id }
}

/** The sidebar and the home page show chats too. */
function revalidateChats() {
  revalidatePath(dashboardPaths.home, "layout")
}

/** Of the ids the browser sent, the ones this organization can chat with. */
async function usableDocuments(organizationId: string, ids: unknown) {
  if (!Array.isArray(ids)) return []
  const documents = await db.document.findMany({
    where: {
      id: { in: ids.slice(0, 500).map(String) },
      organizationId,
      status: "indexed",
    },
    select: { id: true },
  })
  return documents.map(({ id }) => ({ documentId: id }))
}

/** The question's first line, cut at a word. */
function titleFrom(question: string) {
  const line = question.split("\n")[0].trim()
  if (line.length <= MAX_TITLE_LENGTH) return line
  const cut = line.slice(0, MAX_TITLE_LENGTH).toWellFormed()
  const space = cut.lastIndexOf(" ")
  return `${space > MAX_TITLE_LENGTH / 2 ? cut.slice(0, space) : cut}…`
}

/** Saves a chat with its first question; its page then asks for the answer. */
export async function createChat(input: {
  question: string
  documentIds: string[]
}): Promise<{ id: string } | { error: string }> {
  const owner = await requireOwner()
  let id: string
  try {
    const checked = await checkQuestion(owner, input.question)
    if ("error" in checked) return checked
    const documents = await usableDocuments(
      owner.organizationId,
      input.documentIds
    )
    if (documents.length === 0) return { error: NO_DOCUMENTS }

    const result = await saveQuestion(owner.organizationId, (tx) =>
      tx.chat.create({
        data: {
          ...owner,
          title: titleFrom(checked.question),
          documents: { create: documents },
          messages: { create: { role: "user", content: checked.question } },
        },
        select: { id: true },
      })
    )
    if ("error" in result) return result
    id = result.saved.id
  } catch (error) {
    console.error("[chat] couldn't create chat", error)
    return { error: FALLBACK }
  }
  revalidateChats()
  return { id }
}

/** Changes which documents a chat answers from. */
export async function setChatDocuments(
  chatId: string,
  documentIds: string[]
): Promise<ChatActionResult> {
  const owner = await requireOwner()
  try {
    const chat = await db.chat.findFirst({
      where: { id: String(chatId), ...owner },
      select: { id: true },
    })
    if (!chat) return { error: "This chat was deleted." }
    const documents = await usableDocuments(owner.organizationId, documentIds)
    if (documents.length === 0) return { error: NO_DOCUMENTS }
    await db.chat.update({
      where: { id: chat.id },
      data: { documents: { deleteMany: {}, create: documents } },
    })
  } catch (error) {
    console.error("[chat] couldn't change documents", error)
    return { error: FALLBACK }
  }
  revalidateChats()
  return {}
}

/** Thumbs up or down; null takes it back. */
export async function rateAnswer(
  messageId: string,
  helpful: boolean | null
): Promise<ChatActionResult> {
  const owner = await requireOwner()
  try {
    await db.chatMessage.updateMany({
      where: { id: String(messageId), role: "assistant", chat: owner },
      data: { helpful: helpful === null ? null : Boolean(helpful) },
    })
  } catch (error) {
    console.error("[chat] couldn't save rating", error)
    return { error: FALLBACK }
  }
  return {}
}

export async function deleteChat(chatId: string): Promise<ChatActionResult> {
  const owner = await requireOwner()
  try {
    await db.chat.deleteMany({ where: { id: String(chatId), ...owner } })
  } catch (error) {
    console.error("[chat] couldn't delete chat", error)
    return { error: FALLBACK }
  }
  revalidateChats()
  return {}
}

/** Deletes the user's own chats in this organization. */
export async function clearChats(): Promise<ChatActionResult> {
  const owner = await requireOwner()
  try {
    await db.chat.deleteMany({ where: owner })
  } catch (error) {
    console.error("[chat] couldn't clear chats", error)
    return { error: FALLBACK }
  }
  revalidateChats()
  return {}
}
