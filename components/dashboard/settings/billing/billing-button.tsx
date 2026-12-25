"use client"

import { useTransition } from "react"

import {
  choosePlan,
  openPortal,
  type BillingActionResult,
} from "@/app/(dashboard)/dashboard/settings/billing/actions"
import { useBillingError } from "@/components/dashboard/settings/billing/billing-error"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import type { BillingPeriod } from "@/config/pricing"
import type { PaidPlanId } from "@/config/stripe"

export type BillingTarget =
  | { planId: PaidPlanId; period: BillingPeriod }
  | "home"
  | "payment-method"
  | "cancel"

/** Goes to the right Stripe page, or shows why it can't. */
function BillingButton({
  target,
  disabled,
  children,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "onClick"> & {
  target: BillingTarget
}) {
  const [pending, startTransition] = useTransition()
  const setError = useBillingError()

  function go() {
    setError(null)
    startTransition(async () => {
      const result: BillingActionResult | undefined =
        typeof target === "string"
          ? await openPortal(target)
          : await choosePlan(target.planId, target.period)
      // Nothing comes back when the browser is on its way to Stripe.
      if (result?.error) setError(result.error)
    })
  }

  return (
    <Button {...props} disabled={disabled || pending} onClick={go}>
      {pending ? <Spinner data-icon="inline-start" /> : null}
      {children}
    </Button>
  )
}

export { BillingButton }
