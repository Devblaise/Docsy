// Stripe constants, shared by the app and scripts/stripe-setup.mjs. The script
// runs in plain Node, so this file only imports types.
import type { BillingPeriod, Plan } from "./pricing"

export type PaidPlanId = Exclude<Plan["id"], "free">

export const paidPlanIds: PaidPlanId[] = ["pro", "business"]
export const billingPeriods: BillingPeriod[] = ["monthly", "annual"]

/**
 * One Stripe product per paid plan. The ids are ours, so they're the same in
 * the sandbox and in live mode, and a subscription's plan is read from its
 * product: customers on an old price keep their plan when prices change.
 */
export const stripeProductIds: Record<PaidPlanId, string> = {
  pro: "docsy_pro",
  business: "docsy_business",
}

/** Finds the current price for a plan, without price ids in the environment. */
export function stripePriceLookupKey(
  planId: PaidPlanId,
  period: BillingPeriod
) {
  return `${stripeProductIds[planId]}_${period}`
}

export const stripeIntervals = { monthly: "month", annual: "year" } as const

/** Marks the customer portal configuration that belongs to this app. */
export const stripePortalMetadata = { app: "docsy", purpose: "billing" }

/** Labels our checkouts in the Stripe Dashboard. */
export const stripeCheckoutIdentifier = "docsy_billing_eeywpgvk"

/** The events /api/stripe/webhook acts on. Subscribe the endpoint to these. */
export const stripeWebhookEvents = [
  "checkout.session.completed",
  "checkout.session.async_payment_succeeded",
  "checkout.session.async_payment_failed",
  "customer.subscription.created",
  "customer.subscription.updated",
  "customer.subscription.deleted",
  "invoice.paid",
  "invoice.payment_failed",
] as const
