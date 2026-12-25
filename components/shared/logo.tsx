import Link from "next/link"

import { cn } from "@/lib/utils"

function DocsyMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-8 flex-col items-start justify-center gap-[3px] rounded-lg bg-foreground px-[7px]",
        className
      )}
    >
      <span className="h-[3px] w-4 rounded-full bg-background/70" />
      <span className="h-[3px] w-[18px] rounded-full bg-amber-400" />
      <span className="h-[3px] w-2.5 rounded-full bg-background/70" />
    </span>
  )
}

function DocsyLogo({
  className,
  href = "/",
}: {
  className?: string
  href?: string
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-2.5 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        className
      )}
    >
      <DocsyMark />
      <span className="text-lg font-semibold tracking-tight">Docsy</span>
    </Link>
  )
}

export { DocsyLogo, DocsyMark }
