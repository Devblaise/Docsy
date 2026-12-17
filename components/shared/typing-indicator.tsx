import { cn } from "@/lib/utils"

const delays = ["0ms", "150ms", "300ms"]

/** Three bouncing dots, shown while a reply is being written. */
function TypingIndicator({
  className,
  label = "Typing",
}: {
  className?: string
  label?: string
}) {
  return (
    <span
      role="status"
      aria-label={label}
      className={cn("inline-flex h-4 items-center gap-1", className)}
    >
      {delays.map((delay) => (
        <span
          key={delay}
          aria-hidden="true"
          style={{ animationDelay: delay }}
          className="size-1.5 animate-typing rounded-full bg-muted-foreground motion-reduce:animate-none"
        />
      ))}
    </span>
  )
}

export { TypingIndicator }
