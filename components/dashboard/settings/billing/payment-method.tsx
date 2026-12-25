import { BillingButton } from "@/components/dashboard/settings/billing/billing-button"
import { BillingErrorArea } from "@/components/dashboard/settings/billing/billing-error"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { PaymentMethodSummary } from "@/lib/billing/details"

function PaymentMethod({ method }: { method: PaymentMethodSummary | null }) {
  return (
    <Card className="[--card-spacing:--spacing(6)]">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Payment method</CardTitle>
      </CardHeader>
      <CardContent>
        {method ? (
          <BillingErrorArea className="flex flex-wrap items-center gap-4">
            <span className="rounded-md border bg-muted px-2 py-1 font-mono text-xs font-bold uppercase">
              {method.label}
            </span>
            <p className="flex-1">
              {method.last4 ? (
                <>
                  <span className="sr-only">Ending in </span>
                  <span aria-hidden="true">•••• </span>
                  {method.last4}
                </>
              ) : null}
              {method.expires ? (
                <span className="text-muted-foreground">
                  {" "}
                  · expires {method.expires}
                </span>
              ) : null}
            </p>
            {/* Opens Stripe's customer portal. */}
            <BillingButton target="payment-method" variant="outline">
              Update
            </BillingButton>
          </BillingErrorArea>
        ) : (
          <p className="text-sm text-muted-foreground">
            No payment method yet. You&apos;ll add one when you choose a paid
            plan.
          </p>
        )}
      </CardContent>
    </Card>
  )
}

export { PaymentMethod }
