import { cn } from "@/lib/utils"

// Full class strings so Tailwind can see them. Below the breakpoint the list
// is a horizontal scroll-snap row that bleeds to the screen edge (undoing the
// Container padding); from the breakpoint up it becomes a grid.
const layouts = {
  sm: {
    list: "-mx-4 scroll-px-4 px-4 sm:mx-0 sm:grid sm:snap-none sm:overflow-visible sm:p-0",
    item: "w-[85%] max-w-sm shrink-0 snap-start sm:w-auto sm:max-w-none",
  },
  md: {
    list: "-mx-4 scroll-px-4 px-4 sm:-mx-6 sm:scroll-px-6 sm:px-6 md:mx-0 md:grid md:snap-none md:overflow-visible md:p-0",
    item: "w-[85%] max-w-sm shrink-0 snap-start md:w-auto md:max-w-none",
  },
} as const

/**
 * A list of cards that scrolls sideways on small screens and becomes a grid
 * from `breakpoint` up. Pass the grid columns in `className`.
 */
function SnapScrollList<T>({
  items,
  getKey,
  renderItem,
  label,
  breakpoint = "sm",
  className,
}: {
  items: readonly T[]
  getKey: (item: T) => string
  renderItem: (item: T) => React.ReactNode
  /** Names the list for screen readers, since it can be focused to scroll. */
  label: string
  breakpoint?: keyof typeof layouts
  className?: string
}) {
  const layout = layouts[breakpoint]

  return (
    <ul
      aria-label={label}
      // Focusable so keyboard users can scroll it with the arrow keys.
      tabIndex={0}
      className={cn(
        "flex snap-x snap-mandatory [scrollbar-width:none] gap-4 overflow-x-auto overscroll-x-contain py-px outline-none focus-visible:inset-ring-2 focus-visible:inset-ring-ring/50 [&::-webkit-scrollbar]:hidden",
        layout.list,
        className
      )}
    >
      {items.map((item) => (
        <li key={getKey(item)} className={cn("flex", layout.item)}>
          {renderItem(item)}
        </li>
      ))}
    </ul>
  )
}

export { SnapScrollList }
