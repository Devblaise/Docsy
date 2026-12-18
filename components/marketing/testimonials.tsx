import { SectionHeading } from "@/components/marketing/section-heading"
import { SnapScrollList } from "@/components/marketing/snap-scroll-list"
import { Container } from "@/components/shared/container"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Card, CardContent } from "@/components/ui/card"

// Placeholder quotes from the design — replace with real, approved customer quotes before launch.
const testimonials = [
  {
    quote:
      "I stopped re-reading 80-page contracts to find one clause. Docsy answers and shows me the exact line — I verify in a click instead of an hour.",
    name: "Dana Reyes",
    role: "Counsel",
    company: "Northwind Legal",
  },
  {
    quote:
      "Multi-doc search across a quarter of filings is the feature I didn't know I needed. Every figure it returns is traceable to the page.",
    name: "Marcus Osei",
    role: "Analyst",
    company: "Meridian Capital",
  },
  {
    quote:
      "When Docsy can't support a claim, it tells me. That single behavior is why our research team actually trusts it.",
    name: "Sara Kim",
    role: "Lead",
    company: "Atlas Research",
  },
]

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()
}

function Testimonials() {
  return (
    <section aria-labelledby="testimonials-title" className="py-16">
      <Container className="flex flex-col gap-12">
        <SectionHeading
          id="testimonials-title"
          eyebrow="In the field"
          title="The people who can't afford a wrong answer."
        />

        <SnapScrollList
          label="Testimonials"
          breakpoint="md"
          items={testimonials}
          getKey={(t) => t.name}
          className="md:grid-cols-3 md:gap-5"
          renderItem={(t) => (
            <Card className="w-full [--card-spacing:--spacing(6)]">
              <CardContent className="h-full">
                <figure className="flex h-full flex-col justify-between gap-6">
                  <blockquote className="text-base leading-relaxed">
                    &ldquo;{t.quote}&rdquo;
                  </blockquote>
                  <figcaption className="flex items-center gap-3">
                    <Avatar size="lg">
                      <AvatarFallback>{initials(t.name)}</AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col">
                      <span className="font-medium">{t.name}</span>
                      <span className="text-muted-foreground">
                        {t.role} · {t.company}
                      </span>
                    </div>
                  </figcaption>
                </figure>
              </CardContent>
            </Card>
          )}
        />
      </Container>
    </section>
  )
}

export { Testimonials }
