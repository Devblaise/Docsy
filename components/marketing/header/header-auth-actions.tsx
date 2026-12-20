"use client"

import Link from "next/link"

import { AccountMenu } from "@/components/auth/account-menu"
import { AuthButton } from "@/components/auth/auth-button"
import { Button } from "@/components/ui/button"
import { useSession } from "@/lib/auth/client"
import { DEFAULT_SIGNED_IN_PATH } from "@/lib/auth/redirects"
import { cn } from "@/lib/utils"

/**
 * The header's right-hand actions: "Sign in" / "Try Docsy free" for visitors,
 * "Dashboard" plus the account menu (without "Manage account") once signed in.
 *
 * The session is read on the client so marketing pages stay static.
 */
function HeaderAuthActions() {
  const { data: session, isPending } = useSession()

  if (session) {
    return (
      <>
        <Button
          size="lg"
          className="hidden h-9 px-4 sm:inline-flex"
          nativeButton={false}
          render={<Link href={DEFAULT_SIGNED_IN_PATH} />}
        >
          Dashboard
        </Button>
        <AccountMenu user={session.user} />
      </>
    )
  }

  // While the session loads, hold the visitor buttons' space without showing
  // them, so a signed-in user doesn't see "Sign in" flash before the avatar.
  const loading = isPending ? "invisible" : undefined
  return (
    <>
      <AuthButton
        view="sign-in"
        variant="ghost"
        size="lg"
        aria-hidden={isPending || undefined}
        tabIndex={isPending ? -1 : undefined}
        className={cn("hidden h-9 px-3 sm:inline-flex", loading)}
      >
        Sign in
      </AuthButton>
      <AuthButton
        view="sign-up"
        size="lg"
        aria-hidden={isPending || undefined}
        tabIndex={isPending ? -1 : undefined}
        className={cn("hidden h-9 px-4 sm:inline-flex", loading)}
      >
        Try Docsy free
      </AuthButton>
    </>
  )
}

export { HeaderAuthActions }
