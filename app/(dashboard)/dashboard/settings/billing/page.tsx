import type { Metadata } from "next"

import { InvoiceList } from "@/components/dashboard/settings/billing/invoice-list"
import { PaymentMethod } from "@/components/dashboard/settings/billing/payment-method"
import { PlanSummary } from "@/components/dashboard/settings/billing/plan-summary"
import { dashboardPaths } from "@/config/dashboard"
import { plans } from "@/config/pricing"
import { requireOrganization } from "@/lib/auth/organization"
import { getBillingDetails } from "@/lib/dashboard/placeholder-data"

export const metadata: Metadata = {
  title: "Billing",
  robots: { index: false, follow: false },
}

export default async function BillingSettingsPage() {
  await requireOrganization(dashboardPaths.billing)

  const billing = getBillingDetails()
  const index = plans.findIndex((p) => p.id === billing.planId)
  const plan = plans[index]
  const upgradeTo = plans[index + 1]

  return (
    <div className="flex flex-col gap-6">
      <PlanSummary plan={plan} billing={billing} upgradeTo={upgradeTo} />
      <PaymentMethod card={billing.card} />
      <InvoiceList invoices={billing.invoices} />
    </div>
  )
}
