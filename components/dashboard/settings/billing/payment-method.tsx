import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { BillingDetails } from "@/lib/dashboard/placeholder-data"

function PaymentMethod({ card }: { card: BillingDetails["card"] }) {
  const expiry = `${String(card.expMonth).padStart(2, "0")}/${String(card.expYear).slice(-2)}`

  return (
    <Card className="[--card-spacing:--spacing(6)]">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Payment method</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center gap-4">
        <span className="rounded-md border bg-muted px-2 py-1 font-mono text-xs font-bold uppercase">
          {card.brand}
        </span>
        <p className="flex-1">
          <span className="sr-only">Card ending in </span>
          <span aria-hidden="true">•••• </span>
          {card.last4}
          <span className="text-muted-foreground"> · expires {expiry}</span>
        </p>
        {/* Opens the payment provider's portal once billing is connected. */}
        <Button variant="outline" disabled>
          Update
        </Button>
      </CardContent>
    </Card>
  )
}

export { PaymentMethod }
