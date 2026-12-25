"use server"

import { redirect } from "next/navigation"

import { dashboardPaths } from "@/config/dashboard"
import type { BillingPeriod } from "@/config/pricing"
import { billingPeriods, paidPlanIds, type PaidPlanId } from "@/config/stripe"
import {
  canManageOrganization,
  requireOrganization,
} from "@/lib/auth/organization"
import {
  expireOpenCheckouts,
  getOrCreateCustomer,
} from "@/lib/billing/customer"
import {
  createCheckout,
  createPortal,
  getPriceId,
  type PortalFlow,
} from "@/lib/billing/sessions"
import { syncCustomer } from "@/lib/billing/sync"
import { db } from "@/lib/db"
import { isStripeConfigured } from "@/lib/stripe"

/** Only failures come back; otherwise the browser goes to Stripe. */
export type BillingActionResult = { error: string }

const FAILED = "We couldn't reach our payment provider. Please try again."

async function requireBillingManager() {
  const { user, organization } = await requireOrganization(
    dashboardPaths.billing
  )
  if (!canManageOrganization(organization.role)) {
    return { error: "Only owners and admins can change the plan." }
  }
  if (!isStripeConfigured) {
    return { error: "Payments aren't set up yet." }
  }
  return { user, organization }
}

/** Subscribes through Checkout, or changes an existing subscription in the portal. */
export async function choosePlan(
  planId: PaidPlanId,
  period: BillingPeriod
): Promise<BillingActionResult> {
  const manager = await requireBillingManager()
  if ("error" in manager) return { error: manager.error! }
  // Action arguments come from the browser, whatever the types say.
  if (!paidPlanIds.includes(planId) || !billingPeriods.includes(period)) {
    return { error: "Choose a plan from the list." }
  }

  let url: string
  try {
    const customerId = await getOrCreateCustomer(
      manager.organization,
      manager.user.email
    )
    // Fresh from Stripe, so a second subscription can't start by accident.
    const current = await syncCustomer(customerId)
    const priceId = await getPriceId(planId, period)

    if (!current) {
      await expireOpenCheckouts(customerId)
      url = await createCheckout(customerId, priceId)
    } else if (current.status === "incomplete") {
      return {
        error: "Your last payment is still being processed. Try again later.",
      }
    } else if (current.priceId === priceId && !current.cancelAt) {
      return { error: "You're already on this plan." }
    } else {
      // An unpaid bill or a planned ending has to be settled first; the
      // portal's home page offers both.
      const canSwitch =
        !current.cancelAt && ["active", "trialing"].includes(current.status)
      const flow: PortalFlow = canSwitch
        ? {
            type: "change-plan",
            subscriptionId: current.id,
            itemId: current.itemId,
            priceId,
          }
        : { type: "home" }
      url = await createPortal(customerId, flow)
    }
  } catch (error) {
    console.error("[billing] couldn't start a plan change", error)
    return { error: FAILED }
  }
  redirect(url)
}

/** Opens Stripe's portal to update the card, cancel, or see everything. */
export async function openPortal(
  target: "home" | "payment-method" | "cancel"
): Promise<BillingActionResult> {
  const manager = await requireBillingManager()
  if ("error" in manager) return { error: manager.error! }

  const billing = await db.organizationBilling.findUnique({
    where: { organizationId: manager.organization.id },
  })
  if (!billing) return { error: "There's no subscription to manage yet." }

  let url: string
  try {
    const canCancel = billing.stripeSubscriptionId && !billing.cancelAt
    const flow: PortalFlow =
      target === "payment-method"
        ? { type: "payment-method" }
        : target === "cancel" && canCancel
          ? { type: "cancel", subscriptionId: billing.stripeSubscriptionId! }
          : { type: "home" }
    url = await createPortal(billing.stripeCustomerId, flow)
  } catch (error) {
    console.error("[billing] couldn't open the portal", error)
    return { error: FAILED }
  }
  redirect(url)
}
