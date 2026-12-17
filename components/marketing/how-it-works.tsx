import { FeatureCard } from "@/components/marketing/feature-card"
import { SectionHeading } from "@/components/marketing/section-heading"
import { Container } from "@/components/shared/container"

const steps = [
  {
    title: "Upload & index",
    description:
      "Drop in files or whole folders — 40+ formats. Scans are OCR'd automatically and embedded into your private, searchable vector store.",
  },
  {
    title: "Ask in plain language",
    description:
      "Ask across one document or your entire library. Docsy streams back an answer and pulls from exactly the right files.",
  },
  {
    title: "Verify in one click",
    description:
      "Every claim carries a citation. Open the source reader to see the exact highlighted passage and page it came from.",
  },
]

function HowItWorks() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-title"
      className="scroll-mt-16 py-16"
    >
      <Container className="flex flex-col gap-12">
        <SectionHeading
          id="how-it-works-title"
          eyebrow="How it works"
          title="From a folder of files to a trusted answer in three steps."
        />

        <ol className="grid gap-5 md:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step.title} className="flex">
              <FeatureCard
                marker={
                  <span className="font-mono text-sm font-semibold text-brand">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                }
                title={step.title}
                description={step.description}
              />
            </li>
          ))}
        </ol>
      </Container>
    </section>
  )
}

export { HowItWorks }
