import { Spinner } from "@/components/ui/spinner"

/** Full-page "Setting up Meridian Capital…" shown while the workspace is created. */
function OrganizationSetupLoader({ name }: { name: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-1 flex-col items-center justify-center gap-5 px-4 text-center"
    >
      <Spinner
        aria-hidden="true"
        role="presentation"
        className="size-8 text-brand"
      />
      <p className="text-muted-foreground">Setting up {name}…</p>
    </div>
  )
}

export { OrganizationSetupLoader }
