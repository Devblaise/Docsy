"use client"

import { useState } from "react"

import { PricingCard } from "@/components/marketing/pricing/pricing-card"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import {
  annualDiscountLabel,
  plans,
  type BillingPeriod,
} from "@/config/pricing"
import { cn } from "@/lib/utils"

/** Billing toggle and plan cards. Client-only because the toggle holds state. */
function PricingPlans() {
  const [billing, setBilling] = useState<BillingPeriod>("annual")
  const isAnnual = billing === "annual"

  return (
    <div className="flex flex-col items-center gap-12">
      <div className="flex items-center gap-3 text-[15px]">
        <span
          aria-hidden="true"
          className={cn(isAnnual ? "text-muted-foreground" : "text-foreground")}
        >
          Monthly
        </span>
        <Switch
          id="billing-period"
          checked={isAnnual}
          onCheckedChange={(checked) =>
            setBilling(checked ? "annual" : "monthly")
          }
          aria-label="Bill annually"
        />
        <Label
          htmlFor="billing-period"
          className={cn(
            "text-[15px] font-normal",
            isAnnual ? "text-foreground" : "text-muted-foreground"
          )}
        >
          Annual
          <Badge className="rounded-md bg-brand/15 font-mono font-semibold text-brand">
            {annualDiscountLabel}
          </Badge>
        </Label>
      </div>

      <ul className="grid w-full max-w-5xl items-start gap-6 lg:grid-cols-3">
        {plans.map((plan) => (
          <li key={plan.id} className="flex">
            <PricingCard plan={plan} billing={billing} />
          </li>
        ))}
      </ul>
    </div>
  )
}

export { PricingPlans }
