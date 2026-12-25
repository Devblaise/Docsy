// PLACEHOLDER: figures copied from the dashboard mockups. There is no
// plan model yet, and the question limit isn't enforced. Replace each getter
// with a real query once they exist; the components only depend on the types.

export type WorkspaceSummary = {
  questionLimit: number
  plan: string
}

export function getWorkspaceSummary(): WorkspaceSummary {
  return {
    questionLimit: 50,
    plan: "Pro",
  }
}

export type Invoice = {
  id: string
  issuedAt: Date
  /** In cents, to avoid floating-point money. */
  amountCents: number
  status: "paid" | "open" | "void"
  /** The payment provider's hosted PDF, once billing is connected. */
  pdfUrl?: string
}

export type BillingDetails = {
  planId: "free" | "pro" | "business"
  period: "monthly" | "annual"
  renewsAt: Date
  card: { brand: string; last4: string; expMonth: number; expYear: number }
  invoices: Invoice[]
}

// No payment provider is connected yet (Stripe or similar).
export function getBillingDetails(): BillingDetails {
  return {
    planId: "pro",
    period: "monthly",
    renewsAt: new Date("2026-08-20T00:00:00Z"),
    card: { brand: "Visa", last4: "4242", expMonth: 9, expYear: 2028 },
    invoices: [
      {
        id: "inv_2026_07",
        issuedAt: new Date("2026-07-20T00:00:00Z"),
        amountCents: 1900,
        status: "paid",
      },
      {
        id: "inv_2026_06",
        issuedAt: new Date("2026-06-20T00:00:00Z"),
        amountCents: 1900,
        status: "paid",
      },
      {
        id: "inv_2026_05",
        issuedAt: new Date("2026-05-20T00:00:00Z"),
        amountCents: 1900,
        status: "paid",
      },
    ],
  }
}
