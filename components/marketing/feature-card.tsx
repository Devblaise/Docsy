import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { cn } from "@/lib/utils"

/** Card with a small marker (step number or icon), a title and a description. */
function FeatureCard({
  marker,
  title,
  description,
  className,
}: {
  marker: React.ReactNode
  title: React.ReactNode
  description: React.ReactNode
  className?: string
}) {
  return (
    <Card className={cn("w-full [--card-spacing:--spacing(6)]", className)}>
      <CardHeader className="gap-3">
        <div aria-hidden="true" className="mb-2 flex">
          {marker}
        </div>
        <CardTitle className="text-lg">{title}</CardTitle>
        <CardDescription className="text-[15px] leading-relaxed">
          {description}
        </CardDescription>
      </CardHeader>
    </Card>
  )
}

export { FeatureCard }
