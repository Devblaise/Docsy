import Link from "next/link"

import { ItemGroup } from "@/components/ui/item"

/** Heading, a "View all"-style link, and a bordered list of rows. */
function ListSection({
  id,
  title,
  linkLabel,
  linkHref,
  children,
}: {
  id: string
  title: string
  linkLabel: string
  linkHref: string
  children: React.ReactNode
}) {
  return (
    <section aria-labelledby={id} className="flex min-w-0 flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <h2 id={id} className="text-base font-semibold">
          {title}
        </h2>
        <Link
          href={linkHref}
          className="rounded-sm text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {linkLabel}
        </Link>
      </div>
      <ItemGroup className="gap-0 divide-y overflow-hidden rounded-xl border">
        {children}
      </ItemGroup>
    </section>
  )
}

/** Flat rows; ListSection draws the border and the rules between them. */
const listRowClassName = "gap-4 rounded-none border-0 px-5 py-4"

export { ListSection, listRowClassName }
