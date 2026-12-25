import Link from "next/link"

import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { dashboardPaths } from "@/config/dashboard"
import type { Plan } from "@/config/pricing"

const cardClassName = "gap-4 [--card-spacing:--spacing(6)]"
const labelId = "questions-this-month"

/** Documents in the library, questions used this month, and the current plan. */
function StatCards({
  plan,
  documentCount,
  questionsThisMonth,
}: {
  plan: Plan
  documentCount: number
  questionsThisMonth: number
}) {
  const { documentLimit, questionLimit } = plan

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <Card className={cardClassName}>
        <CardHeader>
          <CardDescription>Documents</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="tabular-nums">
            <span className="text-4xl font-semibold tracking-tight">
              {documentCount}
            </span>
            {documentLimit === null ? null : (
              <span className="text-muted-foreground"> / {documentLimit}</span>
            )}
          </p>
        </CardContent>
      </Card>

      <Card className={cardClassName}>
        <CardHeader>
          <CardDescription id={labelId}>Questions this month</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <p className="tabular-nums">
            <span className="text-2xl font-semibold tracking-tight">
              {questionsThisMonth}
            </span>
            <span className="text-muted-foreground">
              {" "}
              / {questionLimit ?? "unlimited"}
            </span>
          </p>
          {questionLimit === null ? null : (
            <Progress
              value={Math.min(questionsThisMonth, questionLimit)}
              max={questionLimit}
              aria-labelledby={labelId}
              className="**:data-[slot=progress-indicator]:bg-brand **:data-[slot=progress-track]:h-1.5"
            />
          )}
        </CardContent>
      </Card>

      <Card className={cardClassName}>
        <CardHeader>
          <CardDescription>Current plan</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center gap-3">
          <p className="text-2xl font-semibold tracking-tight">{plan.name}</p>
          <Badge
            className="rounded-md bg-brand/15 text-brand hover:bg-brand/25"
            render={
              <Link href={dashboardPaths.billing} aria-label="Manage plan" />
            }
          >
            Manage
          </Badge>
        </CardContent>
      </Card>
    </div>
  )
}

export { StatCards }
