// Creates Docsy's plans in Stripe from config/pricing.ts: products, monthly and
// annual prices, and the customer portal's settings. Safe to run again: it
// updates what exists. After changing a price in config/pricing.ts, run it to
// add the new price; existing subscribers keep the one they signed up for.
//
//   npm run stripe:setup            sandbox or test mode
//   npm run stripe:setup -- --live  live mode
import "dotenv/config"

import Stripe from "stripe"

import { plans } from "../config/pricing.ts"
import {
  billingPeriods,
  paidPlanIds,
  stripeIntervals,
  stripePortalMetadata,
  stripePriceLookupKey,
  stripeProductIds,
} from "../config/stripe.ts"

const key = process.env.STRIPE_SECRET_KEY
if (!key) {
  console.error("STRIPE_SECRET_KEY is not set")
  process.exit(1)
}
if (!/^(sk|rk)_test_/.test(key) && !process.argv.includes("--live")) {
  console.error("This isn't a test key. Add --live to set up live mode.")
  process.exit(1)
}

const stripe = new Stripe(key)

async function upsertProduct(plan) {
  const id = stripeProductIds[plan.id]
  const details = {
    name: `Docsy ${plan.name}`,
    description: plan.description,
    active: true,
  }
  try {
    await stripe.products.retrieve(id)
    await stripe.products.update(id, details)
  } catch (error) {
    if (error.code !== "resource_missing") throw error
    await stripe.products.create({ id, ...details })
  }
  return id
}

async function upsertPrice(plan, product, period) {
  const lookupKey = stripePriceLookupKey(plan.id, period)
  // config/pricing.ts has the price per month; annual is charged once a year.
  const amount = plan.price[period] * 100 * (period === "annual" ? 12 : 1)
  const { data } = await stripe.prices.list({ lookup_keys: [lookupKey] })
  const existing = data[0]
  if (existing?.active && existing.unit_amount === amount) return existing.id

  // Prices can't be edited: add a new one and move the lookup key to it.
  const price = await stripe.prices.create({
    product,
    currency: "usd",
    unit_amount: amount,
    recurring: { interval: stripeIntervals[period] },
    lookup_key: lookupKey,
    transfer_lookup_key: true,
  })
  return price.id
}

async function upsertPortal(products) {
  const settings = {
    business_profile: { headline: "Manage your Docsy plan" },
    metadata: stripePortalMetadata,
    features: {
      invoice_history: { enabled: true },
      payment_method_update: { enabled: true },
      customer_update: {
        enabled: true,
        allowed_updates: ["email", "name", "address", "tax_id"],
      },
      subscription_cancel: { enabled: true, mode: "at_period_end" },
      subscription_update: {
        enabled: true,
        default_allowed_updates: ["price"],
        // Charges or credits the difference straight away.
        proration_behavior: "always_invoice",
        products,
      },
    },
  }
  const { data } = await stripe.billingPortal.configurations.list({
    active: true,
    limit: 100,
  })
  const existing = data.find(
    ({ metadata }) =>
      metadata?.app === stripePortalMetadata.app &&
      metadata?.purpose === stripePortalMetadata.purpose
  )
  const configuration = existing
    ? await stripe.billingPortal.configurations.update(existing.id, settings)
    : await stripe.billingPortal.configurations.create(settings)
  return configuration.id
}

const products = []
for (const planId of paidPlanIds) {
  const plan = plans.find(({ id }) => id === planId)
  const product = await upsertProduct(plan)
  const prices = []
  for (const period of billingPeriods) {
    const price = await upsertPrice(plan, product, period)
    prices.push(price)
    console.log(`${stripePriceLookupKey(planId, period)}  ${price}`)
  }
  products.push({ product, prices })
}
console.log(`customer portal  ${await upsertPortal(products)}`)
