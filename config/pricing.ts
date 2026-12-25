export type BillingPeriod = "monthly" | "annual"

export type Plan = {
  id: "free" | "pro" | "business"
  name: string
  description: string
  /** Price per month, in USD, for each billing period. */
  price: Record<BillingPeriod, number>
  /** Documents in the library at once; null is unlimited. */
  documentLimit: number | null
  /** Questions per month for the whole organization; null is unlimited. */
  questionLimit: number | null
  cta: string
  featured?: boolean
  features: { label: string; emphasis?: boolean }[]
}

/** Discount shown next to the "Annual" toggle. */
export const annualDiscountLabel = "-20%"

export const plans: Plan[] = [
  {
    id: "free",
    name: "Free",
    description: "For trying it on a handful of files.",
    price: { monthly: 0, annual: 0 },
    documentLimit: 5,
    questionLimit: 5,
    cta: "Get started",
    features: [
      { label: "Up to 5 documents" },
      { label: "5 questions per month" },
      { label: "Cited answers & source reader" },
      { label: "OCR for scanned files" },
    ],
  },
  {
    id: "pro",
    name: "Pro",
    description: "For professionals living in documents.",
    price: { monthly: 19, annual: 15 },
    documentLimit: null,
    questionLimit: 50,
    cta: "Try Docsy free",
    featured: true,
    features: [
      { label: "Everything in Free, plus:" },
      { label: "Unlimited documents" },
      { label: "50 questions per month" },
      { label: "Multi-document search" },
      { label: "Stronger model & API access" },
      { label: "Drive & Notion integrations" },
    ],
  },
  {
    id: "business",
    name: "Business",
    description: "For power users who never want to hit a limit.",
    price: { monthly: 49, annual: 39 },
    documentLimit: null,
    questionLimit: null,
    cta: "Get Business",
    features: [
      { label: "Everything in Pro, plus:" },
      { label: "Unlimited questions per month", emphasis: true },
      { label: "Unlimited documents" },
      { label: "Priority support" },
    ],
  },
]
