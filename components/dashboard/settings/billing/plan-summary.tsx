import { BillingButton } from "@/components/dashboard/settings/billing/billing-button"
import { BillingErrorArea } from "@/components/dashboard/settings/billing/billing-error"
import { ChangePlanDialog } from "@/components/dashboard/settings/billing/change-plan-dialog"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { plans } from "@/config/pricing"
import type { OrganizationPlan } from "@/lib/billing/plan"
import { formatDate } from "@/lib/format"

/** Amber banner with the current plan, price, renewal date and plan actions. */
function PlanSummary({
  current,
  canManage,
  available,
}: {
  current: OrganizationPlan
  /** Owners and admins. */
  canManage: boolean
  /** Whether payments are set up on this server. */
  available: boolean
}) {
  const { plan, period, renewsAt, cancelAt } = current
  const isPaid = plan.id !== "free"
  const upgradeTo = plans[plans.indexOf(plan) + 1]
  const date = cancelAt ?? renewsAt

  return (
    <Card className="bg-brand/10 ring-brand/60 [--card-spacing:--spacing(6)] sm:flex-row sm:items-center">
      <CardHeader className="flex-1">
        <CardTitle className="text-lg font-semibold">
          {plan.name} plan
        </CardTitle>
        <CardDescription>
          ${plan.price[period]} /{" "}
          {isPaid && period === "annual" ? "month, billed yearly" : "month"}
          {isPaid && date ? (
            <>
              {cancelAt ? " · ends " : " · renews "}
              <time dateTime={date.toISOString()}>{formatDate(date)}</time>
            </>
          ) : null}
        </CardDescription>
      </CardHeader>
      {canManage ? (
        <CardContent>
          <BillingErrorArea className="flex flex-wrap gap-2">
            <ChangePlanDialog
              currentPlanId={plan.id}
              currentPeriod={period}
              subscribed={isPaid}
              ending={cancelAt !== null}
              disabled={!available}
            />
            {cancelAt ? (
              <BillingButton
                target="home"
                size="lg"
                className="h-9"
                disabled={!available}
              >
                Keep {plan.name}
              </BillingButton>
            ) : upgradeTo && upgradeTo.id !== "free" ? (
              <BillingButton
                target={{ planId: upgradeTo.id, period }}
                size="lg"
                className="h-9"
                disabled={!available}
              >
                Upgrade to {upgradeTo.name}
              </BillingButton>
            ) : null}
          </BillingErrorArea>
        </CardContent>
      ) : null}
    </Card>
  )
}

export { PlanSummary }
