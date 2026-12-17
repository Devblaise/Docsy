import { Features } from "@/components/marketing/features"
import { Hero } from "@/components/marketing/hero/hero"
import { HowItWorks } from "@/components/marketing/how-it-works"
import { TrustedBy } from "@/components/marketing/trusted-by"

export default function LandingPage() {
  return (
    <>
      <Hero />
      <TrustedBy />
      <HowItWorks />
      <Features />
    </>
  )
}
