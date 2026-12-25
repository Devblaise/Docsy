import "server-only"

import { cache } from "react"

import { plans, type BillingPeriod, type Plan } from "@/config/pricing"
import { db } from "@/lib/db"

/**
 * Statuses that give access to the paid plan. "past_due" is included: Stripe
 * is still retrying the card, and ends the subscription if that fails.
 */
const ACTIVE_STATUSES = ["active", "trialing", "past_due"]

export function isActiveStatus(status: string | null | undefined) {
  return ACTIVE_STATUSES.includes(status ?? "")
}

export type OrganizationPlan = {
  /** What the organization can use now. */
  plan: Plan
  period: BillingPeriod
  /** Stripe's status, or null without a subscription. */
  status: string | null
  renewsAt: Date | null
  /** Set when the plan ends on this date instead of renewing. */
  cancelAt: Date | null
}

/** The organization's plan, from our own database. Free unless it's paid for. */
export const getOrganizationPlan = cache(
  async (organizationId: string): Promise<OrganizationPlan> => {
    const billing = await db.organizationBilling.findUnique({
      where: { organizationId },
    })
    const paidPlan = isActiveStatus(billing?.status)
      ? plans.find((plan) => plan.id === billing?.planId)
      : undefined

    return {
      plan: paidPlan ?? plans[0],
      period: billing?.period === "annual" ? "annual" : "monthly",
      status: billing?.status ?? null,
      renewsAt: billing?.currentPeriodEnd ?? null,
      cancelAt: billing?.cancelAt ?? null,
    }
  }
)
