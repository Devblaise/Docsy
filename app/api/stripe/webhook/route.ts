import type Stripe from "stripe"

import { stripeWebhookEvents } from "@/config/stripe"
import { syncCustomer } from "@/lib/billing/sync"
import { isStripeConfigured, requireStripe } from "@/lib/stripe"

const handledEvents: readonly string[] = stripeWebhookEvents

/**
 * Stripe calls this when something about a subscription changes: paid,
 * renewed, card failed, plan changed, canceled. This, not the page people
 * return to, is what registers a plan: they may close the tab after paying.
 */
export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET
  if (!isStripeConfigured || !secret) {
    console.error("[billing] STRIPE_SECRET_KEY / STRIPE_WEBHOOK_SECRET not set")
    return new Response("Not configured", { status: 503 })
  }

  let event: Stripe.Event
  try {
    // The signature covers the exact bytes, so read the body unparsed.
    event = await requireStripe().webhooks.constructEventAsync(
      await request.text(),
      request.headers.get("stripe-signature") ?? "",
      secret
    )
  } catch {
    return new Response("Invalid signature", { status: 400 })
  }

  if (handledEvents.includes(event.type)) {
    // Every event in the list is about an object with a customer.
    const { customer } = event.data.object as {
      customer?: string | { id: string } | null
    }
    const customerId = typeof customer === "string" ? customer : customer?.id
    try {
      if (customerId) await syncCustomer(customerId)
    } catch (error) {
      // Stripe sends the event again later.
      console.error(`[billing] ${event.type} ${event.id} failed`, error)
      return new Response("Sync failed", { status: 500 })
    }
  }

  return new Response(null, { status: 200 })
}
