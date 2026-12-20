import { AuthDialogProvider } from "@/components/auth/auth-dialog-provider"
import { SiteHeader } from "@/components/marketing/header/site-header"
import { SiteFooter } from "@/components/marketing/site-footer"

export default function MarketingLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <AuthDialogProvider>
      <div className="flex min-h-svh flex-col">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </div>
    </AuthDialogProvider>
  )
}
