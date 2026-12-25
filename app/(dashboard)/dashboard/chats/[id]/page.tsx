import type { Metadata } from "next"
import { LayersIcon } from "lucide-react"
import { notFound } from "next/navigation"
import { cache } from "react"

import { ChatView } from "@/components/dashboard/chat/chat-view"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { Badge } from "@/components/ui/badge"
import { chatPath } from "@/config/dashboard"
import { requireOrganization } from "@/lib/auth/organization"
import { getChat } from "@/lib/chat/queries"
import { getDocumentChoices } from "@/lib/documents/queries"

type Props = { params: Promise<{ id: string }> }

/** Shared by the page and its title. */
const loadChat = cache(async (id: string) => {
  const { user, organization } = await requireOrganization(chatPath(id))
  const owner = { userId: user.id, organizationId: organization.id }
  return { user, organization, chat: await getChat(owner, id) }
})

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { chat } = await loadChat((await params).id)
  return {
    title: chat?.title ?? "Chat",
    robots: { index: false, follow: false },
  }
}

export default async function ChatPage({ params }: Props) {
  const { user, organization, chat } = await loadChat((await params).id)
  // Someone else's chat looks the same as a missing one.
  if (!chat) notFound()
  const documents = await getDocumentChoices(organization.id)
  const count = chat.documentIds.length

  return (
    <>
      <DashboardHeader
        title={chat.title}
        user={user}
        badge={
          <Badge
            variant="outline"
            className="shrink-0 font-mono text-muted-foreground max-sm:hidden"
          >
            <LayersIcon data-icon="inline-start" />
            {count} {count === 1 ? "doc" : "docs"}
          </Badge>
        }
      />
      <ChatView
        key={chat.id}
        chatId={chat.id}
        initialMessages={chat.messages}
        documents={documents}
        documentIds={chat.documentIds}
      />
    </>
  )
}
