import { Faq } from "@/components/marketing/faq"
import { Features } from "@/components/marketing/features"
import { FooterCta } from "@/components/marketing/footer-cta"
import { Hero } from "@/components/marketing/hero/hero"
import { HowItWorks } from "@/components/marketing/how-it-works"
import { Pricing } from "@/components/marketing/pricing/pricing"
import { Privacy } from "@/components/marketing/privacy"
import { Stats } from "@/components/marketing/stats"
import { Testimonials } from "@/components/marketing/testimonials"
import { TrustedBy } from "@/components/marketing/trusted-by"

export default function LandingPage() {
  return (
    <>
      <Hero />
      <TrustedBy />
      <HowItWorks />
      <Features />
      <Privacy />
      <Stats />
      <Testimonials />
      <Pricing />
      <Faq />
      <FooterCta />
    </>
  )
}
