import "server-only"

import type Stripe from "stripe"

import { dashboardPaths } from "@/config/dashboard"
import type { BillingPeriod } from "@/config/pricing"
import {
  stripeCheckoutIdentifier,
  stripePortalMetadata,
  stripePriceLookupKey,
  type PaidPlanId,
} from "@/config/stripe"
import { requireStripe } from "@/lib/stripe"

// Stripe's own pages: Checkout to subscribe, the customer portal for the rest.

function appUrl(path: string) {
  const base = process.env.BETTER_AUTH_URL
  if (!base) throw new Error("BETTER_AUTH_URL is not set")
  return new URL(path, base).toString()
}

/** People come back through here, which refreshes the plan before the page. */
const returnPath = `${dashboardPaths.billing}/return`

/** The current price for a plan. `npm run stripe:setup` creates them. */
export async function getPriceId(planId: PaidPlanId, period: BillingPeriod) {
  const lookupKey = stripePriceLookupKey(planId, period)
  const { data } = await requireStripe().prices.list({
    lookup_keys: [lookupKey],
    active: true,
    limit: 1,
  })
  if (!data[0]) {
    throw new Error(`No price "${lookupKey}": run "npm run stripe:setup"`)
  }
  return data[0].id
}

export async function createCheckout(customerId: string, priceId: string) {
  // No payment_method_types: Stripe offers what suits each customer.
  const session = await requireStripe().checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    line_items: [{ price: priceId, quantity: 1 }],
    integration_identifier: stripeCheckoutIdentifier,
    success_url: appUrl(`${returnPath}?from=checkout`),
    cancel_url: appUrl(dashboardPaths.billing),
  })
  if (!session.url) throw new Error(`${session.id} has no URL`)
  return session.url
}

async function getPortalConfigurationId() {
  const { data } = await requireStripe().billingPortal.configurations.list({
    active: true,
    limit: 100,
  })
  const configuration = data.find(({ metadata }) =>
    Object.entries(stripePortalMetadata).every(
      ([key, value]) => metadata?.[key] === value
    )
  )
  if (!configuration) {
    throw new Error('No portal configuration: run "npm run stripe:setup"')
  }
  return configuration.id
}

export type PortalFlow =
  | { type: "home" }
  | { type: "payment-method" }
  | { type: "cancel"; subscriptionId: string }
  | {
      type: "change-plan"
      subscriptionId: string
      itemId: string
      priceId: string
    }

function flowData(
  flow: PortalFlow
): Stripe.BillingPortal.SessionCreateParams.FlowData | undefined {
  const after_completion = {
    type: "redirect" as const,
    redirect: { return_url: appUrl(returnPath) },
  }
  switch (flow.type) {
    case "home":
      return undefined
    case "payment-method":
      return { type: "payment_method_update", after_completion }
    case "cancel":
      return {
        type: "subscription_cancel",
        subscription_cancel: { subscription: flow.subscriptionId },
        after_completion,
      }
    case "change-plan":
      return {
        type: "subscription_update_confirm",
        subscription_update_confirm: {
          subscription: flow.subscriptionId,
          items: [{ id: flow.itemId, price: flow.priceId, quantity: 1 }],
        },
        after_completion,
      }
  }
}

export async function createPortal(customerId: string, flow: PortalFlow) {
  const session = await requireStripe().billingPortal.sessions.create({
    customer: customerId,
    configuration: await getPortalConfigurationId(),
    return_url: appUrl(returnPath),
    flow_data: flowData(flow),
  })
  return session.url
}
