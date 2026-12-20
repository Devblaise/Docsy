import { CheckIcon } from "lucide-react"

import { AuthButton } from "@/components/auth/auth-button"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import type { BillingPeriod, Plan } from "@/config/pricing"
import { cn } from "@/lib/utils"

function PricingCard({
  plan,
  billing,
}: {
  plan: Plan
  billing: BillingPeriod
}) {
  const price = plan.price[billing]
  const isPaid = plan.price.monthly > 0

  return (
    <Card
      className={cn(
        "relative w-full gap-6 overflow-visible bg-background [--card-spacing:--spacing(7)]",
        plan.featured && "shadow-2xl ring-2 shadow-brand/15 ring-brand"
      )}
    >
      {plan.featured ? (
        <Badge className="absolute -top-2.5 left-7 h-6 rounded-md bg-brand px-2 font-mono font-semibold tracking-wide text-black uppercase">
          Most popular
        </Badge>
      ) : null}

      <CardHeader className="gap-2">
        <CardTitle className="text-lg font-semibold">{plan.name}</CardTitle>
        <CardDescription className="text-[15px]">
          {plan.description}
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <p className="flex items-baseline gap-1">
            <span className="text-5xl font-semibold tracking-tight tabular-nums">
              ${price}
            </span>
            <span className="text-muted-foreground">/mo</span>
          </p>
          {isPaid ? (
            <p className="text-sm text-muted-foreground">
              {billing === "annual" ? "billed annually" : "billed monthly"}
            </p>
          ) : null}
        </div>

        <AuthButton
          view="sign-up"
          variant={plan.featured ? "default" : "outline"}
          size="lg"
          className="h-11 w-full text-base"
        >
          {plan.cta}
        </AuthButton>

        <ul className="flex flex-col gap-3.5 text-[15px]">
          {plan.features.map((feature) => (
            <li
              key={feature.label}
              className={cn(
                "flex items-center gap-3 text-muted-foreground",
                feature.emphasis && "font-semibold text-foreground"
              )}
            >
              <CheckIcon
                aria-hidden="true"
                className="size-4 shrink-0 text-brand"
              />
              {feature.label}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}

export { PricingCard }
