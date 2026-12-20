import type { Metadata } from "next"

import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { requireSession } from "@/lib/auth/session"

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
}

// Placeholder body until the dashboard home (ui-design/dashboard/) is built.
export default async function DashboardPage() {
  const { user } = await requireSession("/dashboard")

  return (
    <div className="min-h-svh bg-muted/40">
      <DashboardHeader title="Home" user={user} />
      <main className="px-4 py-10 sm:px-6">
        <Card className="max-w-xl [--card-spacing:--spacing(6)]">
          <CardHeader>
            <CardTitle className="text-lg">Welcome, {user.name}</CardTitle>
            <CardDescription>
              You&apos;re signed in as {user.email}. The workspace is coming
              soon.
            </CardDescription>
          </CardHeader>
        </Card>
      </main>
    </div>
  )
}
