import { GaugeIcon } from "lucide-react"
import Link from "next/link"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { dashboardPaths } from "@/config/dashboard"

/** A plan limit the organization has reached, and who can lift it. */
export type PlanLimit = {
  message: string
  /** Owners and admins can upgrade; members have to ask them. */
  canUpgrade: boolean
}

function PlanLimitNotice({ limit }: { limit: PlanLimit }) {
  return (
    <Alert role="status" className="border-brand/60 bg-brand/10">
      <GaugeIcon />
      <AlertTitle>You&apos;ve reached your plan&apos;s limit</AlertTitle>
      <AlertDescription>
        <p>
          {limit.message}{" "}
          {limit.canUpgrade ? (
            <Link href={dashboardPaths.billing}>Upgrade your plan</Link>
          ) : (
            "Ask an owner or admin to upgrade."
          )}
        </p>
      </AlertDescription>
    </Alert>
  )
}

export { PlanLimitNotice }
