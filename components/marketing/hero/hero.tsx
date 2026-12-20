import Link from "next/link"
import { ArrowRightIcon, CheckIcon, PlayIcon } from "lucide-react"

import { AuthButton } from "@/components/auth/auth-button"
import { HeroPreview } from "@/components/marketing/hero/hero-preview"
import { Container } from "@/components/shared/container"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

const perks = ["Free for 5 documents", "No card required"]

function Hero() {
  return (
    <section aria-labelledby="hero-title" className="pt-14 pb-13 md:pt-20">
      <Container className="grid items-center gap-14 lg:grid-cols-2 lg:gap-12">
        <div className="flex flex-col items-start">
          <Badge
            variant="outline"
            className="h-7 gap-2 px-3 text-sm font-normal text-muted-foreground"
          >
            <span
              className="size-1.5 rounded-full bg-brand"
              aria-hidden="true"
            />
            Grounded answers — a citation for every claim
          </Badge>

          <h1
            id="hero-title"
            className="mt-6 text-5xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-6xl"
          >
            Chat with your documents.{" "}
            <span className="bg-linear-to-r from-brand/15 to-brand/15 box-decoration-clone bg-size-[100%_0.3em] bg-bottom bg-no-repeat">
              Verify every word.
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
            Docsy reads your PDFs, contracts, and reports, then answers in plain
            language — with a link to the exact passage behind every claim. No
            more Ctrl-F. No skimming. No hallucinations.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <AuthButton
              view="sign-up"
              size="lg"
              className="h-12 gap-2 px-6 text-base"
            >
              Try Docsy free
              <ArrowRightIcon />
            </AuthButton>
            <Button
              variant="outline"
              size="lg"
              className="h-12 gap-2 px-6 text-base"
              nativeButton={false}
              render={<Link href="#how-it-works" />}
            >
              <PlayIcon className="fill-current" />
              See how it works
            </Button>
          </div>

          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
            {perks.map((perk) => (
              <li key={perk} className="flex items-center gap-1.5">
                <CheckIcon className="size-4 text-brand" aria-hidden="true" />
                {perk}
              </li>
            ))}
          </ul>
        </div>

        <HeroPreview className="w-full lg:ml-auto lg:max-w-xl" />
      </Container>
    </section>
  )
}

export { Hero }
