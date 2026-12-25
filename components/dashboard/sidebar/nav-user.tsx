"use client"

import {
  ChevronsUpDownIcon,
  CreditCardIcon,
  LogOutIcon,
  UserIcon,
} from "lucide-react"
import Link from "next/link"

import { useSignOut } from "@/components/auth/use-sign-out"
import { UserAvatar, type AvatarUser } from "@/components/shared/user-avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { Spinner } from "@/components/ui/spinner"
import { dashboardPaths } from "@/config/dashboard"

const itemClassName = "gap-2.5 px-2.5 py-2"

/** Signed-in user at the foot of the sidebar; opens account links and sign out. */
function NavUser({ user, plan }: { user: AvatarUser; plan: string }) {
  const { signingOut, signOut } = useSignOut("/")

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <SidebarMenuButton
                size="lg"
                className="h-14 cursor-pointer gap-3 px-2"
              />
            }
          >
            <UserAvatar user={user} className="size-9" />
            <span className="grid min-w-0 flex-1 leading-tight">
              <span className="truncate font-semibold">{user.name}</span>
              <span className="truncate text-muted-foreground">
                {plan} plan
              </span>
            </span>
            <ChevronsUpDownIcon className="ml-auto text-muted-foreground" />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            side="top"
            align="start"
            sideOffset={8}
            className="w-(--anchor-width) min-w-60 p-1.5"
          >
            <div className="flex items-center gap-3 px-2.5 py-2.5">
              <UserAvatar user={user} size="lg" />
              <div className="grid min-w-0 leading-tight">
                <span className="truncate text-sm font-semibold">
                  {user.name}
                </span>
                <span className="truncate text-sm text-muted-foreground">
                  {user.email}
                </span>
              </div>
            </div>
            <DropdownMenuSeparator className="my-1.5" />
            <DropdownMenuGroup>
              <DropdownMenuItem
                className={itemClassName}
                render={<Link href={dashboardPaths.settings} />}
              >
                <UserIcon />
                Account
              </DropdownMenuItem>
              <DropdownMenuItem
                className={itemClassName}
                render={<Link href={dashboardPaths.billing} />}
              >
                <CreditCardIcon />
                Billing
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator className="my-1.5" />
            <DropdownMenuGroup>
              <DropdownMenuItem
                className={itemClassName}
                closeOnClick={false}
                disabled={signingOut}
                onClick={signOut}
              >
                {signingOut ? <Spinner /> : <LogOutIcon />}
                Sign out
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}

export { NavUser }
