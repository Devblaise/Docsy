import "server-only"

import Stripe from "stripe"

const secretKey = process.env.STRIPE_SECRET_KEY

// The SDK pins the API version it was built for. Retries reuse an idempotency
// key, so a dropped connection can't create anything twice.
const client = secretKey
  ? new Stripe(secretKey, { maxNetworkRetries: 2, timeout: 20_000 })
  : null

export const isStripeConfigured = client !== null

export function requireStripe() {
  if (!client) throw new Error("STRIPE_SECRET_KEY is not set")
  return client
}

/** True when Stripe says the object doesn't exist (deleted, or another account's). */
export function isMissing(error: unknown) {
  return (
    error instanceof Stripe.errors.StripeError &&
    error.code === "resource_missing"
  )
}
