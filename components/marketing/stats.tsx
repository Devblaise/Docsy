import { Container } from "@/components/shared/container"

const stats = [
  { value: "100%", label: "of answers carry a citation" },
  { value: "40+", label: "file formats supported" },
  { value: "<1.2s", label: "to first streamed token" },
  { value: "12M+", label: "pages indexed for customers" },
]

function Stats() {
  return (
    <section
      aria-label="Docsy in numbers"
      className="border-y bg-muted/40 py-16"
    >
      <Container>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
          {stats.map((stat) => (
            // Label comes first in the DOM for screen readers, value is shown on top.
            <div
              key={stat.label}
              className="flex flex-col-reverse items-center gap-3 text-center"
            >
              <dt className="text-sm text-muted-foreground">{stat.label}</dt>
              <dd className="text-4xl font-semibold tracking-tight tabular-nums sm:text-5xl">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  )
}

export { Stats }
