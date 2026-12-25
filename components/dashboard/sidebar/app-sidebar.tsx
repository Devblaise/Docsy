import { PlusIcon } from "lucide-react"
import Link from "next/link"

import { NavMain } from "@/components/dashboard/sidebar/nav-main"
import { NavUser } from "@/components/dashboard/sidebar/nav-user"
import { WorkspaceLabel } from "@/components/dashboard/sidebar/workspace-label"
import { DocsyLogo } from "@/components/shared/logo"
import type { AvatarUser } from "@/components/shared/user-avatar"
import { Button } from "@/components/ui/button"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
} from "@/components/ui/sidebar"
import { dashboardPaths } from "@/config/dashboard"
import type { ActiveOrganization } from "@/lib/auth/organization"
import type { WorkspaceSummary } from "@/lib/dashboard/placeholder-data"

function AppSidebar({
  user,
  organization,
  organizations,
  summary,
  documentCount,
  chatCount,
  recentChats,
}: {
  user: AvatarUser
  organization: ActiveOrganization
  organizations: { id: string; name: string }[]
  summary: WorkspaceSummary
  documentCount: number
  chatCount: number
  recentChats: { id: string; title: string }[]
}) {
  return (
    <Sidebar>
      <SidebarHeader className="gap-4 px-3 pt-3.5">
        <DocsyLogo href={dashboardPaths.home} className="w-fit px-1" />
        <Button
          size="lg"
          className="h-10 w-full"
          nativeButton={false}
          render={<Link href={dashboardPaths.newChat} />}
        >
          <PlusIcon data-icon="inline-start" />
          New chat
        </Button>
      </SidebarHeader>

      <SidebarContent className="px-1">
        <WorkspaceLabel current={organization} organizations={organizations} />
        <NavMain
          counts={{
            chats: chatCount,
            library: documentCount,
          }}
          recentChats={recentChats}
        />
      </SidebarContent>

      <SidebarFooter className="border-t p-2">
        <NavUser user={user} plan={summary.plan} />
      </SidebarFooter>
    </Sidebar>
  )
}

export { AppSidebar }
