import type { Metadata } from "next"

import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { Greeting } from "@/components/dashboard/home/greeting"
import { QuickActions } from "@/components/dashboard/home/quick-actions"
import { RecentChats } from "@/components/dashboard/home/recent-chats"
import { RecentDocuments } from "@/components/dashboard/home/recent-documents"
import { StatCards } from "@/components/dashboard/home/stat-cards"
import { requireOrganization } from "@/lib/auth/organization"
import { getOrganizationPlan } from "@/lib/billing/plan"
import { countQuestionsThisMonth } from "@/lib/billing/usage"
import { getChats } from "@/lib/chat/queries"
import { countDocuments, getRecentDocuments } from "@/lib/documents/queries"

export const metadata: Metadata = {
  title: "Home",
  robots: { index: false, follow: false },
}

export default async function DashboardHomePage() {
  const { user, organization } = await requireOrganization("/dashboard")
  const [
    documentCount,
    recentDocuments,
    recentChats,
    questionsThisMonth,
    { plan },
  ] = await Promise.all([
    countDocuments(organization.id),
    getRecentDocuments(organization.id),
    getChats({ userId: user.id, organizationId: organization.id }, { take: 3 }),
    countQuestionsThisMonth(organization.id),
    getOrganizationPlan(organization.id),
  ])

  return (
    <>
      <DashboardHeader title="Home" user={user} />
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6 lg:py-12">
        <div className="flex flex-col gap-2">
          <Greeting name={user.name} />
          <p className="text-muted-foreground">
            Ask a question, or pick up where you left off.
          </p>
        </div>

        <QuickActions />
        <StatCards
          plan={plan}
          documentCount={documentCount}
          questionsThisMonth={questionsThisMonth}
        />

        <div className="grid gap-8 lg:grid-cols-2">
          <RecentChats chats={recentChats} />
          <RecentDocuments documents={recentDocuments} />
        </div>
      </div>
    </>
  )
}
