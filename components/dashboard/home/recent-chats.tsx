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
import { dashboardPaths } from "@/config/dashboard"
import type { RecentChat } from "@/lib/dashboard/placeholder-data"
import { formatShortAge } from "@/lib/format"

function RecentChats({ chats }: { chats: RecentChat[] }) {
  return (
    <ListSection
      id="recent-chats"
      title="Recent chats"
      linkLabel="View all"
      linkHref={dashboardPaths.chats}
    >
      {chats.map((chat) => (
        <div key={chat.id} role="listitem">
          <Item
            className={listRowClassName}
            render={<Link href={`${dashboardPaths.chats}/${chat.id}`} />}
          >
            <ItemMedia
              variant="icon"
              className="size-9 rounded-lg bg-muted text-brand"
            >
              <MessageSquareIcon />
            </ItemMedia>
            <ItemContent className="min-w-0 gap-0.5">
              <ItemTitle className="text-[15px]">{chat.title}</ItemTitle>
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
