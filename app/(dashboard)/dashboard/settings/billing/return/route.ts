import { redirect } from "next/navigation"
import type { NextRequest } from "next/server"

import { dashboardPaths } from "@/config/dashboard"
import { requireOrganization } from "@/lib/auth/organization"
import { isActiveStatus } from "@/lib/billing/plan"
import { syncOrganization } from "@/lib/billing/sync"

/**
 * Where Stripe's pages send people back to. The webhook registers the plan
 * anyway; syncing here too means the page never shows the old one because the
 * webhook is a second behind.
 */
export async function GET(request: NextRequest) {
  const { organization } = await requireOrganization(dashboardPaths.billing)
  const fromCheckout = request.nextUrl.searchParams.get("from") === "checkout"

  let active = false
  try {
    const subscription = await syncOrganization(organization.id)
    active = isActiveStatus(subscription?.status)
  } catch (error) {
    console.error("[billing] couldn't sync after returning from Stripe", error)
  }

  redirect(
    fromCheckout
      ? `${dashboardPaths.billing}?checkout=${active ? "success" : "processing"}`
      : dashboardPaths.billing
  )
}
