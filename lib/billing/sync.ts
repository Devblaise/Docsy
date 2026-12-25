import "server-only"

import type Stripe from "stripe"

import type { BillingPeriod } from "@/config/pricing"
import { paidPlanIds, stripeProductIds, type PaidPlanId } from "@/config/stripe"
import { isActiveStatus } from "@/lib/billing/plan"
import { db } from "@/lib/db"
import { requireStripe } from "@/lib/stripe"

/** Subscriptions that are over; anything else can still charge the customer. */
const ENDED_STATUSES = ["canceled", "incomplete_expired"]

export function hasEnded(subscription: Stripe.Subscription) {
  return ENDED_STATUSES.includes(subscription.status)
}

export type CurrentSubscription = {
  id: string
  itemId: string
  priceId: string
  planId: PaidPlanId
  period: BillingPeriod
  status: string
  currentPeriodEnd: Date
  cancelAt: Date | null
}

function idOf(value: string | { id: string }) {
  return typeof value === "string" ? value : value.id
}

/**
 * A subscription can be "active" while a bank debit for its first invoice is
 * still on its way. The plan starts when that payment has arrived.
 */
function effectiveStatus(subscription: Stripe.Subscription) {
  const invoice = subscription.latest_invoice
  const awaitingFirstPayment =
    invoice !== null &&
    typeof invoice === "object" &&
    invoice.billing_reason === "subscription_create" &&
    invoice.status !== "paid"
  return awaitingFirstPayment && isActiveStatus(subscription.status)
    ? "incomplete"
    : subscription.status
}

/** Reads our plan from a subscription. Null if it isn't for one of our products. */
function readSubscription(
  subscription: Stripe.Subscription
): CurrentSubscription | null {
  for (const item of subscription.items.data) {
    const productId = idOf(item.price.product)
    const planId = paidPlanIds.find((id) => stripeProductIds[id] === productId)
    if (!planId) continue

    const currentPeriodEnd = new Date(item.current_period_end * 1000)
    // Stripe records a planned ending in either of these fields.
    const cancelAt = subscription.cancel_at
      ? new Date(subscription.cancel_at * 1000)
      : subscription.cancel_at_period_end
        ? currentPeriodEnd
        : null

    return {
      id: subscription.id,
      itemId: item.id,
      priceId: item.price.id,
      planId,
      period: item.price.recurring?.interval === "year" ? "annual" : "monthly",
      status: effectiveStatus(subscription),
      currentPeriodEnd,
      cancelAt,
    }
  }
  console.error(`[billing] ${subscription.id} has no Docsy product`)
  return null
}

/** Active ones first, then the higher plan. */
function rank(subscription: CurrentSubscription) {
  return (
    (isActiveStatus(subscription.status) ? 10 : 0) +
    paidPlanIds.indexOf(subscription.planId)
  )
}

/**
 * Copies the customer's subscription from Stripe to our database and returns
 * it. Always reads the latest state rather than trusting an event's contents,
 * because events can arrive late, twice or out of order. The row lock makes
 * simultaneous syncs take turns, so an older read can't overwrite a newer one.
 */
export async function syncCustomer(
  stripeCustomerId: string
): Promise<CurrentSubscription | null> {
  const stripe = requireStripe()

  return db.$transaction(
    async (tx) => {
      const rows = await tx.$queryRaw<{ organizationId: string }[]>`
        SELECT "organizationId" FROM "organization_billing"
        WHERE "stripeCustomerId" = ${stripeCustomerId} FOR UPDATE`
      // Not ours, or the organization has been deleted.
      if (rows.length === 0) return null

      const { data } = await stripe.subscriptions.list({
        customer: stripeCustomerId,
        status: "all",
        limit: 100,
        expand: ["data.latest_invoice"],
      })
      const current =
        data
          .filter((subscription) => !hasEnded(subscription))
          .map(readSubscription)
          .filter((subscription) => subscription !== null)
          .sort((a, b) => rank(b) - rank(a))[0] ?? null

      await tx.organizationBilling.update({
        where: { stripeCustomerId },
        data: {
          stripeSubscriptionId: current?.id ?? null,
          planId: current?.planId ?? null,
          period: current?.period ?? null,
          status: current?.status ?? null,
          currentPeriodEnd: current?.currentPeriodEnd ?? null,
          cancelAt: current?.cancelAt ?? null,
        },
      })
      return current
    },
    // Longer than Prisma's default: it includes a request to Stripe.
    { maxWait: 10_000, timeout: 60_000 }
  )
}

/** Same, by organization. Null if it never started a checkout. */
export async function syncOrganization(organizationId: string) {
  const billing = await db.organizationBilling.findUnique({
    where: { organizationId },
    select: { stripeCustomerId: true },
  })
  return billing ? syncCustomer(billing.stripeCustomerId) : null
}
