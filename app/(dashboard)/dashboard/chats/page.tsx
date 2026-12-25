import type { Metadata } from "next"
import { MessageSquareIcon, PlusIcon } from "lucide-react"
import Link from "next/link"

import { DeleteChatButton } from "@/components/dashboard/chat/delete-chat-button"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { LibraryPagination } from "@/components/dashboard/library/library-pagination"
import { buttonVariants } from "@/components/ui/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { chatPath, dashboardPaths } from "@/config/dashboard"
import { requireOrganization } from "@/lib/auth/organization"
import { CHATS_PAGE_SIZE, countChats, getChats } from "@/lib/chat/queries"
import { formatShortAge, pluralize } from "@/lib/format"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Chats",
  robots: { index: false, follow: false },
}

/** The user's own chats in this organization. */
export default async function ChatsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const { user, organization } = await requireOrganization(dashboardPaths.chats)
  const owner = { userId: user.id, organizationId: organization.id }
  const [params, total] = await Promise.all([searchParams, countChats(owner)])
  const pageCount = Math.max(1, Math.ceil(total / CHATS_PAGE_SIZE))
  const requested = Number.parseInt(String(params.page), 10) || 1
  const page = Math.min(Math.max(requested, 1), pageCount)
  const chats = await getChats(owner, {
    skip: (page - 1) * CHATS_PAGE_SIZE,
    take: CHATS_PAGE_SIZE,
  })

  return (
    <>
      <DashboardHeader title="Chats" user={user} />
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-4 py-10 sm:px-6 lg:py-12">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 flex-col gap-2">
            <h2 className="text-3xl font-semibold tracking-tight">Chats</h2>
            <p className="text-muted-foreground">
              {pluralize(total, "chat")} · only you can see them.
            </p>
          </div>
          <Link
            href={dashboardPaths.newChat}
            className={cn(buttonVariants({ size: "lg" }), "h-10 px-4")}
          >
            <PlusIcon data-icon="inline-start" />
            New chat
          </Link>
        </div>

        {total === 0 ? (
          <Empty className="border py-16">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <MessageSquareIcon />
              </EmptyMedia>
              <EmptyTitle>No chats yet</EmptyTitle>
              <EmptyDescription>
                Pick some documents and ask a question to start one.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <ul className="divide-y overflow-hidden rounded-xl border">
            {chats.map(({ id, title, preview, updatedAt }) => (
              <li
                key={id}
                className="relative flex items-center gap-4 px-5 py-4 hover:bg-muted/50"
              >
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  {/* The link covers the row; the delete button sits above. */}
                  <Link
                    href={chatPath(id)}
                    className="truncate text-[15px] font-medium outline-none after:absolute after:inset-0 focus-visible:after:ring-3 focus-visible:after:ring-ring/50 focus-visible:after:ring-inset"
                  >
                    {title}
                  </Link>
                  <p className="truncate text-sm text-muted-foreground">
                    {preview}
                  </p>
                </div>
                <time
                  dateTime={updatedAt.toISOString()}
                  className="font-mono text-xs text-muted-foreground"
                >
                  {formatShortAge(updatedAt)}
                </time>
                <div className="relative">
                  <DeleteChatButton id={id} title={title} />
                </div>
              </li>
            ))}
          </ul>
        )}
        {pageCount > 1 ? (
          <LibraryPagination
            page={page}
            pageCount={pageCount}
            hrefFor={(n) =>
              n > 1 ? `${dashboardPaths.chats}?page=${n}` : dashboardPaths.chats
            }
          />
        ) : null}
      </div>
    </>
  )
}
