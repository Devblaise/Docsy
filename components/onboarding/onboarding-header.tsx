import { AccountMenu } from "@/components/auth/account-menu"
import { ThemeToggle } from "@/components/shared/theme-toggle"
import type { AvatarUser } from "@/components/shared/user-avatar"

/**
 * Top bar while the user has no workspace yet: no sidebar or search, since
 * there's nothing to search, but they can still switch theme or sign out.
 */
function OnboardingHeader({
  user,
  title = "Welcome",
}: {
  user: AvatarUser
  title?: string
}) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background px-4 sm:px-6">
      <h1 className="truncate text-base font-semibold">{title}</h1>
      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        <ThemeToggle />
        <AccountMenu user={user} signOutRedirect="/" />
      </div>
    </header>
  )
}

export { OnboardingHeader }
