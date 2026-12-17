import { cn } from "@/lib/utils"

/** Centers content and applies the site's max width and side padding. */
function Container({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("mx-auto w-full max-w-6xl px-4 sm:px-6", className)}
      {...props}
    />
  )
}

export { Container }
