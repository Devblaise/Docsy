"use client"

import { useState } from "react"

import { BillingButton } from "@/components/dashboard/settings/billing/billing-button"
import { BillingErrorArea } from "@/components/dashboard/settings/billing/billing-error"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
} from "@/components/ui/item"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import {
  annualDiscountLabel,
  plans,
  type BillingPeriod,
  type Plan,
} from "@/config/pricing"

function priceLabel(plan: Plan, period: BillingPeriod) {
  const price = plan.price[period]
  if (price === 0) return "$0 / month"
  return period === "annual"
    ? `$${price} / month, $${price * 12} billed yearly`
    : `$${price} / month`
}

/** Every plan, monthly or annual. Stripe's page confirms the choice. */
function ChangePlanDialog({
  currentPlanId,
  currentPeriod,
  subscribed,
  ending,
  disabled,
}: {
  currentPlanId: Plan["id"]
  currentPeriod: BillingPeriod
  /** Has a subscription, so Free means canceling it. */
  subscribed: boolean
  /** Already canceled, running until its end date. */
  ending: boolean
  disabled?: boolean
}) {
  const [period, setPeriod] = useState<BillingPeriod>(currentPeriod)

  return (
    <Dialog>
      <DialogTrigger
        disabled={disabled}
        render={
          <Button variant="outline" size="lg" className="h-9 bg-background" />
        }
      >
        Change plan
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Change plan</DialogTitle>
          <DialogDescription>
            {subscribed
              ? "You'll see what changes on your bill before you confirm."
              : "You'll enter your payment details on the next page."}
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-2.5">
          <Switch
            id="plan-period"
            checked={period === "annual"}
            onCheckedChange={(annual) =>
              setPeriod(annual ? "annual" : "monthly")
            }
          />
          <Label htmlFor="plan-period" className="font-normal">
            Bill annually
            <Badge className="rounded-md bg-brand/15 font-mono font-semibold text-brand">
              {annualDiscountLabel}
            </Badge>
          </Label>
        </div>

        <BillingErrorArea className="flex flex-col gap-3">
          <ItemGroup className="gap-2">
            {plans.map((plan) => {
              const isFree = plan.id === "free"
              const isCurrent =
                plan.id === currentPlanId &&
                (isFree || period === currentPeriod)
              return (
                <Item key={plan.id} role="listitem" variant="outline">
                  <ItemContent>
                    <ItemTitle>{plan.name}</ItemTitle>
                    <ItemDescription>
                      {priceLabel(plan, period)}
                    </ItemDescription>
                  </ItemContent>
                  <ItemActions>
                    {isCurrent ? (
                      <Badge variant="secondary">Current plan</Badge>
                    ) : isFree && ending ? (
                      <Badge variant="secondary">Starts when it ends</Badge>
                    ) : (
                      <BillingButton
                        variant={isFree ? "outline" : "default"}
                        aria-label={`Choose ${plan.name}`}
                        target={
                          plan.id === "free"
                            ? "cancel"
                            : { planId: plan.id, period }
                        }
                      >
                        Choose
                      </BillingButton>
                    )}
                  </ItemActions>
                </Item>
              )
            })}
          </ItemGroup>
        </BillingErrorArea>
      </DialogContent>
    </Dialog>
  )
}

export { ChangePlanDialog }
