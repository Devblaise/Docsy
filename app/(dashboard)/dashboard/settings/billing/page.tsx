import type { Metadata } from "next"

import { BillingNotice } from "@/components/dashboard/settings/billing/billing-notice"
import { InvoiceList } from "@/components/dashboard/settings/billing/invoice-list"
import { PaymentMethod } from "@/components/dashboard/settings/billing/payment-method"
import { PlanSummary } from "@/components/dashboard/settings/billing/plan-summary"
import { dashboardPaths } from "@/config/dashboard"
import {
  canManageOrganization,
  requireOrganization,
} from "@/lib/auth/organization"
import { getBillingDetails } from "@/lib/billing/details"
import { getOrganizationPlan } from "@/lib/billing/plan"
import { isStripeConfigured } from "@/lib/stripe"

export const metadata: Metadata = {
  title: "Billing",
  robots: { index: false, follow: false },
}

/** Null when Stripe can't be reached; the plan itself comes from our database. */
async function loadDetails(organizationId: string) {
  try {
    return await getBillingDetails(organizationId)
  } catch (error) {
    console.error("[billing] couldn't load card and invoices", error)
    return null
  }
}

export default async function BillingSettingsPage({
  searchParams,
}: PageProps<"/dashboard/settings/billing">) {
  const { organization } = await requireOrganization(dashboardPaths.billing)
  const canManage = canManageOrganization(organization.role)
  const [{ checkout }, current, details] = await Promise.all([
    searchParams,
    getOrganizationPlan(organization.id),
    canManage ? loadDetails(organization.id) : null,
  ])

  return (
    <div className="flex flex-col gap-6">
      <BillingNotice
        current={current}
        checkout={typeof checkout === "string" ? checkout : undefined}
      />
      <PlanSummary
        current={current}
        canManage={canManage}
        available={isStripeConfigured}
      />
      {details ? (
        <>
          <PaymentMethod method={details.paymentMethod} />
          <InvoiceList invoices={details.invoices} />
        </>
      ) : (
        <p className="text-sm text-muted-foreground">
          {canManage
            ? "We couldn't load your payment method and invoices. Refresh to try again."
            : "Owners and admins manage the plan, payment method and invoices."}
        </p>
      )}
    </div>
  )
}
