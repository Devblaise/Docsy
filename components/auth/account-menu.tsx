"use client"

import { LogOutIcon, SettingsIcon, ShieldIcon } from "lucide-react"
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
import { Spinner } from "@/components/ui/spinner"
import { staffPaths } from "@/config/staff"
import { MANAGE_ACCOUNT_PATH } from "@/lib/auth/redirects"

const itemClassName = "gap-2.5 px-2.5 py-2"

/**
 * Avatar button that opens the signed-in user's menu.
 *
 * - `showManageAccount` adds the "Manage account" link; the dashboard shows
 *   it, the marketing site doesn't.
 * - `showStaffConsole` adds the "Staff console" link, for Docsy staff only.
 * - `signOutRedirect` is where to go after signing out. Leave it out to stay
 *   on the current page (the marketing site), which re-renders signed out.
 */
function AccountMenu({
  user,
  showManageAccount = false,
  showStaffConsole = false,
  signOutRedirect,
}: {
  user: AvatarUser
  showManageAccount?: boolean
  showStaffConsole?: boolean
  signOutRedirect?: string
}) {
  const { signingOut, signOut: handleSignOut } = useSignOut(signOutRedirect)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Account menu for ${user.name}`}
        className="cursor-pointer rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <UserAvatar user={user} className="size-9" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-72 p-1.5">
        <div className="flex items-center gap-3 px-2.5 py-2.5">
          <UserAvatar user={user} size="lg" />
          <div className="grid min-w-0 leading-tight">
            <span className="truncate text-sm font-semibold">{user.name}</span>
            <span className="truncate text-sm text-muted-foreground">
              {user.email}
            </span>
          </div>
        </div>
        <DropdownMenuSeparator className="my-1.5" />
        <DropdownMenuGroup>
          {showManageAccount ? (
            <DropdownMenuItem
              className={itemClassName}
              render={<Link href={MANAGE_ACCOUNT_PATH} />}
            >
              <SettingsIcon />
              Manage account
            </DropdownMenuItem>
          ) : null}
          {showStaffConsole ? (
            <DropdownMenuItem
              className={itemClassName}
              render={<Link href={staffPaths.overview} />}
            >
              <ShieldIcon />
              Staff console
            </DropdownMenuItem>
          ) : null}
          <DropdownMenuItem
            className={itemClassName}
            closeOnClick={false}
            disabled={signingOut}
            onClick={handleSignOut}
          >
            {signingOut ? <Spinner /> : <LogOutIcon />}
            Sign out
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export { AccountMenu }
