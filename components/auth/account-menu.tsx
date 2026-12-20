"use client"

import { LogOutIcon, SettingsIcon } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"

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
import { signOut } from "@/lib/auth/client"
import { MANAGE_ACCOUNT_PATH } from "@/lib/auth/redirects"

const itemClassName = "gap-2.5 px-2.5 py-2"

/**
 * Avatar button that opens the signed-in user's menu.
 *
 * - `showManageAccount` adds the "Manage account" link; the dashboard shows
 *   it, the marketing site doesn't.
 * - `signOutRedirect` is where to go after signing out. Leave it out to stay
 *   on the current page (the marketing site), which re-renders signed out.
 */
function AccountMenu({
  user,
  showManageAccount = false,
  signOutRedirect,
}: {
  user: AvatarUser
  showManageAccount?: boolean
  signOutRedirect?: string
}) {
  const router = useRouter()
  const [signingOut, setSigningOut] = useState(false)

  async function handleSignOut() {
    setSigningOut(true)
    const { error } = await signOut()
    if (error) {
      setSigningOut(false)
      return
    }
    if (signOutRedirect) router.replace(signOutRedirect)
    router.refresh()
  }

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
