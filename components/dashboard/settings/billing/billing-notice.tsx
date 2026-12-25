import { CircleCheckIcon, ClockIcon, TriangleAlertIcon } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import type { OrganizationPlan } from "@/lib/billing/plan"

/** What just happened at checkout, or what needs attention. */
function BillingNotice({
  current,
  checkout,
}: {
  current: OrganizationPlan
  /** From the URL after Stripe Checkout: "success" or "processing". */
  checkout?: string
}) {
  const isPaid = current.plan.id !== "free"

  if (current.status === "past_due" || current.status === "unpaid") {
    return (
      <Alert variant="destructive">
        <TriangleAlertIcon />
        <AlertTitle>Your last payment didn&apos;t go through</AlertTitle>
        <AlertDescription>
          {isPaid
            ? `Update your payment method to keep the ${current.plan.name} plan.`
            : "Your paid plan is paused until the open invoice is paid."}
        </AlertDescription>
      </Alert>
    )
  }
  // The URL alone isn't proof: only say so if the plan is really registered.
  if (checkout === "success" && isPaid) {
    return (
      <Alert role="status">
        <CircleCheckIcon />
        <AlertTitle>You&apos;re on the {current.plan.name} plan</AlertTitle>
        <AlertDescription>
          Payment received. It applies to everyone in your organization.
        </AlertDescription>
      </Alert>
    )
  }
  if (
    current.status === "incomplete" ||
    (checkout === "processing" && !isPaid)
  ) {
    return (
      <Alert role="status">
        <ClockIcon />
        <AlertTitle>Your payment is being processed</AlertTitle>
        <AlertDescription>
          Your plan starts as soon as it arrives. Refresh this page to check.
        </AlertDescription>
      </Alert>
    )
  }
  return null
}

export { BillingNotice }
