import { ArrowLeftIcon } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"

import { AccountMenu } from "@/components/auth/account-menu"
import { DocsyLogo } from "@/components/shared/logo"
import { ThemeToggle } from "@/components/shared/theme-toggle"
import { StaffNav } from "@/components/staff/staff-nav"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { dashboardPaths } from "@/config/dashboard"
import { staffPaths } from "@/config/staff"
import { requireStaff } from "@/lib/auth/staff"

export const metadata: Metadata = {
  title: "Staff console",
  robots: { index: false, follow: false },
}

/** Separate from the customer dashboard: no workspace, sidebar or organization. */
export default async function StaffLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const { user } = await requireStaff(staffPaths.overview)

  return (
    <div className="flex min-h-svh flex-col">
      <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-background px-4 sm:px-6">
        <DocsyLogo href={staffPaths.overview} />
        <Badge className="rounded-md bg-brand/15 font-mono tracking-wide text-brand uppercase">
          Staff only
        </Badge>
        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <Button
            variant="outline"
            size="lg"
            nativeButton={false}
            render={
              <Link href={dashboardPaths.home} aria-label="Back to dashboard" />
            }
          >
            <ArrowLeftIcon data-icon="inline-start" />
            {/* Icon only on phones, where the header is tight. */}
            <span className="hidden sm:inline">Back to dashboard</span>
          </Button>
          <ThemeToggle />
          <AccountMenu user={user} signOutRedirect="/" />
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-10 sm:px-6 lg:py-12">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-semibold tracking-tight">
            Staff console
          </h1>
          <p className="text-muted-foreground">
            Every account and organization in Docsy.
          </p>
        </div>
        <StaffNav />
        {children}
      </main>
    </div>
  )
}
