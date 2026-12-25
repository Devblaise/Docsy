"use client"

import { ArrowUpFromLineIcon, PlusIcon } from "lucide-react"
import Link from "next/link"

import { useUploads } from "@/components/dashboard/library/upload-provider"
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
  const { openUploads } = useUploads()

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

      <Item
        variant="muted"
        className={cn(
          itemClassName,
          "cursor-pointer border-dashed border-border text-left hover:border-brand"
        )}
        render={<button type="button" onClick={openUploads} />}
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
