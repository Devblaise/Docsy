import Link from "next/link"

import { PricingPlans } from "@/components/marketing/pricing/pricing-plans"
import { SectionHeading } from "@/components/marketing/section-heading"
import { Container } from "@/components/shared/container"
import { siteConfig } from "@/config/site"

function Pricing() {
  return (
    <section
      id="pricing"
      aria-labelledby="pricing-title"
      className="scroll-mt-16 border-y bg-muted/40 py-24"
    >
      <Container className="flex flex-col items-center gap-8">
        <SectionHeading
          id="pricing-title"
          eyebrow="Pricing"
          title="Start free. Upgrade when the answers pay for themselves."
          align="center"
        />

        <PricingPlans />

        <p className="mt-4 text-center text-[15px] text-muted-foreground">
          Questions are the only limit that changes between plans.{" "}
          <Link
            href={siteConfig.links.contact}
            className="font-semibold text-brand hover:underline hover:underline-offset-4"
          >
            Talk to us
          </Link>{" "}
          about custom volumes.
        </p>
      </Container>
    </section>
  )
}

export { Pricing }
