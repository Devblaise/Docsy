import { SearchIcon } from "lucide-react"

import { AccountMenu } from "@/components/auth/account-menu"
import { ThemeToggle } from "@/components/shared/theme-toggle"
import type { AvatarUser } from "@/components/shared/user-avatar"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { isStaffUser } from "@/lib/auth/staff"

/** Top bar of every dashboard page: page title, search, theme and account. */
async function DashboardHeader({
  title,
  user,
}: {
  title: string
  user: AvatarUser & { id: string }
}) {
  const isStaff = await isStaffUser(user.id)

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b bg-background px-4 sm:px-6">
      {/* Mobile: opens the sidebar sheet. Desktop: only shown once it's collapsed (⌘B). */}
      <SidebarTrigger className="-ml-1.5 md:hidden md:group-has-data-[collapsible=offcanvas]/sidebar-wrapper:inline-flex" />
      <h1 className="truncate text-base font-semibold">{title}</h1>

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        {/* Opens the ⌘K command palette once it exists. */}
        <Button
          variant="outline"
          size="lg"
          className="hidden h-9 w-64 justify-start gap-2 pr-1.5 pl-3 font-normal text-muted-foreground md:inline-flex lg:w-80"
        >
          <SearchIcon data-icon="inline-start" />
          <span>Search or ask…</span>
          <Kbd className="ml-auto border bg-muted/60">⌘K</Kbd>
        </Button>
        <Button
          variant="outline"
          size="icon-lg"
          aria-label="Search or ask"
          className="md:hidden"
        >
          <SearchIcon />
        </Button>
        <ThemeToggle />
        <AccountMenu
          user={user}
          showManageAccount
          showStaffConsole={isStaff}
          signOutRedirect="/"
        />
      </div>
    </header>
  )
}

export { DashboardHeader }
