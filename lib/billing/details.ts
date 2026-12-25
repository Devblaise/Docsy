import "server-only"

import type Stripe from "stripe"

import { db } from "@/lib/db"
import { requireStripe } from "@/lib/stripe"

const invoiceStatuses = ["paid", "open", "void", "uncollectible"] as const

export type Invoice = {
  id: string
  issuedAt: Date
  /** In cents, to avoid floating-point money. */
  amountCents: number
  status: (typeof invoiceStatuses)[number]
  /** Stripe's PDF. */
  pdfUrl?: string
}

export type PaymentMethodSummary = {
  /** "visa", or the type for anything that isn't a card: "link". */
  label: string
  last4?: string
  /** "09/28" */
  expires?: string
}

export type BillingDetails = {
  paymentMethod: PaymentMethodSummary | null
  invoices: Invoice[]
}

function summarize(method: Stripe.PaymentMethod): PaymentMethodSummary {
  if (method.card) {
    const { brand, last4, exp_month: month, exp_year: year } = method.card
    return {
      label: brand,
      last4,
      expires: `${String(month).padStart(2, "0")}/${String(year).slice(-2)}`,
    }
  }
  return {
    label: method.type.replaceAll("_", " "),
    last4:
      method.us_bank_account?.last4 ?? method.sepa_debit?.last4 ?? undefined,
  }
}

async function getPaymentMethod(
  customerId: string,
  subscriptionId: string | null
) {
  const stripe = requireStripe()
  if (subscriptionId) {
    const subscription = await stripe.subscriptions.retrieve(subscriptionId, {
      expand: ["default_payment_method"],
    })
    const method = subscription.default_payment_method
    if (method && typeof method === "object") return summarize(method)
  }
  const customer = await stripe.customers.retrieve(customerId, {
    expand: ["invoice_settings.default_payment_method"],
  })
  if (customer.deleted) return null
  const method = customer.invoice_settings.default_payment_method
  return method && typeof method === "object" ? summarize(method) : null
}

async function getInvoices(customerId: string): Promise<Invoice[]> {
  const { data } = await requireStripe().invoices.list({
    customer: customerId,
    limit: 12,
  })
  return data.flatMap((invoice) => {
    const status = invoiceStatuses.find((known) => known === invoice.status)
    if (!invoice.id || !status) return [] // drafts
    return {
      id: invoice.id,
      issuedAt: new Date(invoice.created * 1000),
      amountCents: invoice.total,
      status,
      pdfUrl: invoice.invoice_pdf ?? undefined,
    }
  })
}

/** Card and invoices, read from Stripe each time: we don't store them. */
export async function getBillingDetails(
  organizationId: string
): Promise<BillingDetails> {
  const billing = await db.organizationBilling.findUnique({
    where: { organizationId },
    select: { stripeCustomerId: true, stripeSubscriptionId: true },
  })
  if (!billing) return { paymentMethod: null, invoices: [] }

  const [paymentMethod, invoices] = await Promise.all([
    getPaymentMethod(billing.stripeCustomerId, billing.stripeSubscriptionId),
    getInvoices(billing.stripeCustomerId),
  ])
  return { paymentMethod, invoices }
}
