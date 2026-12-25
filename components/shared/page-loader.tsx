import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

/**
 * Centred spinner for loading.tsx files. It fades in after a moment, so pages
 * that load quickly don't flash it. `fullPage` is for areas without a shell
 * around them yet.
 */
function PageLoader({ fullPage = false }: { fullPage?: boolean }) {
  return (
    <div
      role="status"
      className={cn(
        "flex flex-1 animate-in flex-col items-center justify-center gap-4 px-4 py-24 delay-150 duration-200 fill-mode-both fade-in",
        fullPage && "min-h-svh"
      )}
    >
      <Spinner
        aria-hidden="true"
        role="presentation"
        className="size-8 text-brand"
      />
      <p className="text-sm text-muted-foreground">Loading…</p>
    </div>
  )
}

export { PageLoader }
