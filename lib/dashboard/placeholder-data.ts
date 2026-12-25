// PLACEHOLDER: figures copied from the dashboard mockups. There are no
// chat, plan or usage models yet. Replace each getter
// with a real query once they exist; the components only depend on the types.

export type WorkspaceSummary = {
  chatCount: number
  questionsThisMonth: number
  questionLimit: number
  plan: string
}

export type RecentChat = {
  id: string
  title: string
  preview: string
  updatedAt: Date
}

const HOUR = 60 * 60 * 1000
const DAY = 24 * HOUR

export function getWorkspaceSummary(): WorkspaceSummary {
  return {
    chatCount: 12,
    questionsThisMonth: 32,
    questionLimit: 50,
    plan: "Pro",
  }
}

export function getRecentChats(now = Date.now()): RecentChat[] {
  return [
    {
      id: "termination-terms",
      title: "Termination terms across contracts",
      preview: "Either party may terminate with 60 days' written notice.",
      updatedAt: new Date(now - 2 * HOUR),
    },
    {
      id: "q3-revenue",
      title: "Q3 revenue with page references",
      preview: "Revenue rose 14% to $23.8M, per p.4 of the Q3 report.",
      updatedAt: new Date(now - 1 * DAY),
    },
    {
      id: "liability-caps",
      title: "Liability caps and indemnities",
      preview: "Liability is capped at fees paid in the prior 12 months.",
      updatedAt: new Date(now - 3 * DAY),
    },
  ]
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
