import { cookies } from "next/headers"

import { UploadProvider } from "@/components/dashboard/library/upload-provider"
import { AppSidebar } from "@/components/dashboard/sidebar/app-sidebar"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import {
  canManageOrganization,
  getUserOrganizations,
  requireOrganization,
} from "@/lib/auth/organization"
import { getOrganizationPlan } from "@/lib/billing/plan"
import { checkDocumentLimit } from "@/lib/billing/usage"
import { countChats, getChats } from "@/lib/chat/queries"
import { countDocuments } from "@/lib/documents/queries"

// Seconds. Uploads can finish on any dashboard page, and documents are indexed
// after that response (lib/documents/indexing.ts).
export const maxDuration = 300

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  // Signed-out visitors go to sign in, users without an organization to
  // /onboarding. Layouts don't re-render on client navigation, so pages still
  // call requireOrganization() themselves; this one protects the sidebar.
  const [{ user, organization }, cookieStore] = await Promise.all([
    requireOrganization("/dashboard"),
    cookies(),
  ])
  const owner = { userId: user.id, organizationId: organization.id }
  const [
    organizations,
    documentCount,
    chatCount,
    recentChats,
    { plan },
    documentLimitMessage,
  ] = await Promise.all([
    getUserOrganizations(user.id),
    countDocuments(organization.id),
    countChats(owner),
    getChats(owner, { take: 5 }),
    getOrganizationPlan(organization.id),
    checkDocumentLimit(organization.id),
  ])
  // Written by SidebarProvider when the sidebar is toggled (⌘B).
  const sidebarOpen = cookieStore.get("sidebar_state")?.value !== "false"

  return (
    <SidebarProvider
      defaultOpen={sidebarOpen}
      style={{ "--sidebar-width": "16.5rem" } as React.CSSProperties}
    >
      <AppSidebar
        user={user}
        organization={organization}
        organizations={organizations}
        planName={plan.name}
        documentCount={documentCount}
        chatCount={chatCount}
        recentChats={recentChats.map(({ id, title }) => ({ id, title }))}
      />
      <SidebarInset>
        <UploadProvider
          key={organization.id}
          organizationId={organization.id}
          limit={
            documentLimitMessage
              ? {
                  message: documentLimitMessage,
                  canUpgrade: canManageOrganization(organization.role),
                }
              : undefined
          }
        >
          {children}
        </UploadProvider>
      </SidebarInset>
    </SidebarProvider>
  )
}
