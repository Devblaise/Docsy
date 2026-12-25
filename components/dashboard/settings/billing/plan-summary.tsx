import Link from "next/link"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import type { Plan } from "@/config/pricing"
import type { BillingDetails } from "@/lib/dashboard/placeholder-data"
import { formatDate } from "@/lib/format"

// Until a payment provider is connected, plan changes go to the pricing table.
const PLANS_HREF = "/#pricing"

/** Amber banner with the current plan, price, renewal date and plan actions. */
function PlanSummary({
  plan,
  billing,
  upgradeTo,
}: {
  plan: Plan
  billing: BillingDetails
  /** The next plan up, if there is one. */
  upgradeTo?: Plan
}) {
  const perPeriod =
    billing.period === "annual" ? "month, billed yearly" : "month"

  return (
    <Card className="bg-brand/10 ring-brand/60 [--card-spacing:--spacing(6)] sm:flex-row sm:items-center">
      <CardHeader className="flex-1">
        <CardTitle className="text-lg font-semibold">
          {plan.name} plan
        </CardTitle>
        <CardDescription>
          ${plan.price[billing.period]} / {perPeriod} · renews{" "}
          <time dateTime={billing.renewsAt.toISOString()}>
            {formatDate(billing.renewsAt)}
          </time>
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          size="lg"
          className="h-9 bg-background"
          nativeButton={false}
          render={<Link href={PLANS_HREF} />}
        >
          Change plan
        </Button>
        {upgradeTo ? (
          <Button
            size="lg"
            className="h-9"
            nativeButton={false}
            render={<Link href={PLANS_HREF} />}
          >
            Upgrade to {upgradeTo.name}
          </Button>
        ) : null}
      </CardContent>
    </Card>
  )
}

export { PlanSummary }
