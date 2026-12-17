import { Container } from "@/components/shared/container"

// Placeholder names until real customer logos are available.
const companies = [
  "Northwind Legal",
  "Meridian Capital",
  "Atlas Research",
  "Vertex Ops",
  "Harbor & Co.",
]

function TrustedBy() {
  return (
    <section aria-labelledby="trusted-by-title" className="pt-8 pb-20">
      <Container className="flex flex-col items-center gap-6">
        <h2
          id="trusted-by-title"
          className="font-mono text-xs tracking-[0.2em] text-muted-foreground uppercase"
        >
          Trusted where the answer has to be right
        </h2>
        <ul className="flex flex-wrap justify-center gap-x-12 gap-y-4">
          {companies.map((company) => (
            <li
              key={company}
              className="text-lg font-semibold tracking-wide text-muted-foreground/80 uppercase"
            >
              {company}
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}

export { TrustedBy }
