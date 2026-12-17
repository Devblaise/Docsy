import { cn } from "@/lib/utils"

/** Eyebrow label + title used at the top of each landing section. */
function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  align = "start",
  className,
}: {
  /** Id for the title, so the section can reference it via aria-labelledby. */
  id: string
  eyebrow: string
  title: React.ReactNode
  description?: React.ReactNode
  align?: "start" | "center"
  className?: string
}) {
  return (
    <div
      className={cn(
        "flex max-w-3xl flex-col gap-3",
        align === "center" && "mx-auto items-center text-center",
        className
      )}
    >
      <p className="font-mono text-xs font-semibold tracking-[0.2em] text-brand uppercase">
        {eyebrow}
      </p>
      <h2
        id={id}
        className="text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-4xl"
      >
        {title}
      </h2>
      {description ? (
        <p className="text-lg leading-relaxed text-muted-foreground">
          {description}
        </p>
      ) : null}
    </div>
  )
}

export { SectionHeading }
