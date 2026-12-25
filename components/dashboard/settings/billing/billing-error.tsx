"use client"

import { createContext, use, useState } from "react"

import { FieldError } from "@/components/ui/field"

const BillingErrorContext = createContext<(error: string | null) => void>(
  () => {}
)

/** Lets any billing button inside show its error in one place. */
function BillingErrorArea({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  const [error, setError] = useState<string | null>(null)

  return (
    <BillingErrorContext value={setError}>
      <div className={className}>
        {children}
        {error ? <FieldError>{error}</FieldError> : null}
      </div>
    </BillingErrorContext>
  )
}

function useBillingError() {
  return use(BillingErrorContext)
}

export { BillingErrorArea, useBillingError }
