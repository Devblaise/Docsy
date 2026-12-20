import { ArrowRightIcon } from "lucide-react"

import { AuthButton } from "@/components/auth/auth-button"
import { Container } from "@/components/shared/container"
import { Button } from "@/components/ui/button"

/**
 * Closing call to action. The panel uses the inverted theme colours
 * (foreground as background), so it is dark in light mode and light in dark mode.
 */
function FooterCta() {
  return (
    <section aria-labelledby="footer-cta-title" className="py-16">
      <Container>
        <div className="relative isolate overflow-hidden rounded-3xl bg-foreground px-6 py-20 text-center text-background sm:py-24">
          {/* Soft amber glow along the top edge */}
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,color-mix(in_oklch,var(--brand)_22%,transparent),transparent)]"
          />

          <div className="mx-auto flex max-w-xl flex-col items-center gap-6">
            <h2
              id="footer-cta-title"
              className="text-4xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-6xl"
            >
              Stop skimming.
              <br />
              Start asking.
            </h2>
            <p className="text-lg leading-relaxed text-background/70">
              Upload your first documents and get cited answers in minutes. Free
              for 5 files — no card required.
            </p>

            <div className="mt-2 flex flex-wrap justify-center gap-3">
              <AuthButton
                view="sign-up"
                size="lg"
                className="h-12 gap-2 bg-brand px-6 text-base text-black hover:bg-brand/90"
              >
                Try Docsy free
                <ArrowRightIcon />
              </AuthButton>
              <Button
                variant="outline"
                size="lg"
                className="h-12 border-background/25 bg-transparent px-6 text-base text-background hover:bg-background/10 hover:text-background dark:border-background/25 dark:bg-transparent dark:hover:bg-background/10"
              >
                Try the ⌘K search
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}

export { FooterCta }
