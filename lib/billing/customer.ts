import "server-only"

import { db } from "@/lib/db"
import { isMissing, requireStripe } from "@/lib/stripe"
import { hasEnded } from "@/lib/billing/sync"

async function customerExists(id: string) {
  try {
    const customer = await requireStripe().customers.retrieve(id)
    return !customer.deleted
  } catch (error) {
    if (isMissing(error)) return false
    throw error
  }
}

/**
 * The organization's Stripe customer, created at its first checkout. Replaced
 * if Stripe no longer knows it, e.g. after changing to another sandbox.
 */
export async function getOrCreateCustomer(
  organization: { id: string; name: string },
  email: string
) {
  const billing = await db.organizationBilling.findUnique({
    where: { organizationId: organization.id },
    select: { stripeCustomerId: true },
  })
  if (billing && (await customerExists(billing.stripeCustomerId))) {
    return billing.stripeCustomerId
  }

  const customer = await requireStripe().customers.create({
    name: organization.name,
    email,
    // For people reading the Stripe Dashboard; the app uses its own table.
    metadata: { organizationId: organization.id },
  })

  if (billing) {
    await db.organizationBilling.update({
      where: { organizationId: organization.id },
      data: {
        stripeCustomerId: customer.id,
        stripeSubscriptionId: null,
        planId: null,
        period: null,
        status: null,
        currentPeriodEnd: null,
        cancelAt: null,
      },
    })
    return customer.id
  }

  // If two people start at the same moment, both use whichever was saved first.
  await db.organizationBilling.createMany({
    data: { organizationId: organization.id, stripeCustomerId: customer.id },
    skipDuplicates: true,
  })
  const saved = await db.organizationBilling.findUniqueOrThrow({
    where: { organizationId: organization.id },
    select: { stripeCustomerId: true },
  })
  return saved.stripeCustomerId
}

/** Closes checkout pages still open elsewhere, so nobody pays twice. */
export async function expireOpenCheckouts(stripeCustomerId: string) {
  const stripe = requireStripe()
  const { data } = await stripe.checkout.sessions.list({
    customer: stripeCustomerId,
    status: "open",
    limit: 100,
  })
  for (const session of data) await stripe.checkout.sessions.expire(session.id)
}

/**
 * Before an organization is deleted: stops its subscription straight away, so
 * nobody is charged for something that's gone. Throws if Stripe can't be
 * reached, which stops the deletion too.
 */
export async function endOrganizationBilling(organizationId: string) {
  const billing = await db.organizationBilling.findUnique({
    where: { organizationId },
    select: { stripeCustomerId: true },
  })
  if (!billing) return

  const stripe = requireStripe()
  const customer = billing.stripeCustomerId
  if (!(await customerExists(customer))) return
  await expireOpenCheckouts(customer)
  const { data } = await stripe.subscriptions.list({
    customer,
    status: "all",
    limit: 100,
  })
  for (const subscription of data) {
    if (!hasEnded(subscription)) {
      await stripe.subscriptions.cancel(subscription.id)
    }
  }
}
