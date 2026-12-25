import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { SettingsNav } from "@/components/dashboard/settings/settings-nav"
import { dashboardPaths } from "@/config/dashboard"
import { requireOrganization } from "@/lib/auth/organization"

export default async function SettingsLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const { user } = await requireOrganization(dashboardPaths.settings)

  return (
    <>
      <DashboardHeader title="Settings" user={user} />
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-10 sm:px-6 lg:py-12">
        <div className="flex flex-col gap-2">
          <h2 className="text-3xl font-semibold tracking-tight">Settings</h2>
          <p className="text-muted-foreground">
            Manage your profile, plan, and account.
          </p>
        </div>
        <SettingsNav />
        {children}
      </div>
    </>
  )
}
