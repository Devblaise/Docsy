import { MessageSquareIcon } from "lucide-react"
import Link from "next/link"

import {
  ListSection,
  listRowClassName,
} from "@/components/dashboard/home/list-section"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import { chatPath, dashboardPaths } from "@/config/dashboard"
import type { ChatSummary } from "@/lib/chat/queries"
import { formatShortAge } from "@/lib/format"

function RecentChats({ chats }: { chats: ChatSummary[] }) {
  return (
    <ListSection
      id="recent-chats"
      title="Recent chats"
      linkLabel="View all"
      linkHref={dashboardPaths.chats}
    >
      {chats.length === 0 ? (
        <p className="px-5 py-8 text-center text-sm text-muted-foreground">
          No chats yet. Ask your documents something.
        </p>
      ) : null}
      {chats.map((chat) => (
        <div key={chat.id} role="listitem">
          <Item
            className={listRowClassName}
            render={<Link href={chatPath(chat.id)} />}
          >
            <ItemMedia
              variant="icon"
              className="size-9 rounded-lg bg-muted text-brand"
            >
              <MessageSquareIcon />
            </ItemMedia>
            <ItemContent className="min-w-0 gap-0.5">
              <ItemTitle className="block truncate text-[15px]">
                {chat.title}
              </ItemTitle>
              <ItemDescription className="line-clamp-1">
                {chat.preview}
              </ItemDescription>
            </ItemContent>
            <ItemActions className="self-start">
              <time
                dateTime={chat.updatedAt.toISOString()}
                className="font-mono text-xs text-muted-foreground"
              >
                {formatShortAge(chat.updatedAt)}
              </time>
            </ItemActions>
          </Item>
        </div>
      ))}
    </ListSection>
  )
}

export { RecentChats }
