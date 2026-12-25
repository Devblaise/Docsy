import { ArrowUpFromLineIcon, PlusIcon } from "lucide-react"
import Link from "next/link"

import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import { dashboardPaths } from "@/config/dashboard"
import { cn } from "@/lib/utils"

const itemClassName = "gap-4 rounded-xl p-5"
const mediaClassName = "size-11 rounded-lg [&_svg]:size-5"
const titleClassName = "text-base font-semibold"

/** The two big entry points: ask something, or add documents. */
function QuickActions() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Item
        variant="outline"
        className={itemClassName}
        render={<Link href={dashboardPaths.newChat} />}
      >
        <ItemMedia
          className={cn(mediaClassName, "bg-primary text-primary-foreground")}
        >
          <PlusIcon />
        </ItemMedia>
        <ItemContent className="gap-0.5">
          <ItemTitle className={titleClassName}>Start a new chat</ItemTitle>
          <ItemDescription>Ask across your library</ItemDescription>
        </ItemContent>
      </Item>

      {/* Uploads live in the library until the upload dialog is built. */}
      <Item
        variant="muted"
        className={cn(
          itemClassName,
          "border-dashed border-border hover:border-brand"
        )}
        render={<Link href={dashboardPaths.library} />}
      >
        <ItemMedia className={cn(mediaClassName, "border bg-muted text-brand")}>
          <ArrowUpFromLineIcon />
        </ItemMedia>
        <ItemContent className="gap-0.5">
          <ItemTitle className={titleClassName}>Upload documents</ItemTitle>
          <ItemDescription>PDF, Word, slides, scans</ItemDescription>
        </ItemContent>
      </Item>
    </div>
  )
}

export { QuickActions }
