"use client"

import { CheckIcon, FileIcon } from "lucide-react"
import { useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { FieldError } from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"
import { partUnit } from "@/lib/documents/file-types"
import type { DocumentChoice } from "@/lib/documents/queries"
import { formatBytes, pluralize } from "@/lib/format"
import { cn } from "@/lib/utils"

function describe({ extension, sizeBytes, partCount }: DocumentChoice) {
  const unit = partUnit(extension)
  const size = formatBytes(sizeBytes)
  return unit && partCount ? `${size} · ${pluralize(partCount, unit)}` : size
}

function PickerContent({
  documents,
  initial,
  onCancel,
  onConfirm,
}: {
  documents: DocumentChoice[]
  initial: string[]
  onCancel: () => void
  onConfirm: (ids: string[]) => Promise<string | undefined> | undefined
}) {
  const [selected, setSelected] = useState(() => new Set(initial))
  const [error, setError] = useState<string>()
  const [saving, setSaving] = useState(false)
  const ready = documents.filter(({ status }) => status === "indexed")
  // Documents can be deleted while this is open.
  const chosen = ready.filter(({ id }) => selected.has(id)).map(({ id }) => id)
  const allChosen = ready.length > 0 && chosen.length === ready.length

  function toggle(id: string) {
    const next = new Set(selected)
    if (!next.delete(id)) next.add(id)
    setSelected(next)
  }

  async function confirm() {
    setSaving(true)
    setError(await onConfirm(chosen))
    setSaving(false)
  }

  return (
    <>
      <Command
        // The value is the id, since names repeat; search by name.
        filter={(_, search, keywords) =>
          keywords?.[0]?.toLowerCase().includes(search.trim().toLowerCase())
            ? 1
            : 0
        }
      >
        <CommandInput placeholder="Search your library…" />
        <CommandList className="max-h-80">
          <CommandEmpty>
            {documents.length === 0
              ? "Your library is empty."
              : "No matching documents."}
          </CommandEmpty>
          <CommandGroup
            heading={`Library · ${pluralize(documents.length, "document")}`}
          >
            {documents.map((document) => {
              const { id, name, extension, status } = document
              const isReady = status === "indexed"
              const isSelected = isReady && selected.has(id)
              return (
                <CommandItem
                  key={id}
                  value={id}
                  keywords={[name]}
                  disabled={!isReady}
                  onSelect={() => toggle(id)}
                  // The last icon is the component's own check mark.
                  className="gap-3 py-2 [&>svg:last-child]:hidden"
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "flex size-4 shrink-0 items-center justify-center rounded-[4px] border border-input",
                      isSelected &&
                        "border-primary bg-primary text-primary-foreground"
                    )}
                  >
                    {isSelected ? <CheckIcon className="size-3.5" /> : null}
                  </span>
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                    <FileIcon />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate font-medium">{name}</span>
                    <span className="text-xs text-muted-foreground">
                      {describe(document)}
                    </span>
                    {isSelected ? (
                      <span className="sr-only">Selected</span>
                    ) : null}
                  </span>
                  <Badge
                    variant="outline"
                    className="rounded-md font-mono uppercase"
                  >
                    {extension}
                  </Badge>
                  {isReady ? null : (
                    <span className="font-mono text-xs text-muted-foreground">
                      indexing…
                    </span>
                  )}
                </CommandItem>
              )
            })}
          </CommandGroup>
        </CommandList>
      </Command>
      {error ? <FieldError className="px-4">{error}</FieldError> : null}
      <div className="flex flex-wrap items-center gap-2 border-t bg-muted/50 px-4 py-3">
        <p
          role="status"
          className="font-mono text-xs text-muted-foreground tabular-nums"
        >
          {chosen.length} selected
        </p>
        {ready.length > 0 ? (
          <Button
            variant="link"
            size="sm"
            onClick={() =>
              setSelected(new Set(allChosen ? [] : ready.map(({ id }) => id)))
            }
          >
            {allChosen ? "Clear" : "Select all"}
          </Button>
        ) : null}
        <div className="ml-auto flex gap-2">
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button disabled={chosen.length === 0 || saving} onClick={confirm}>
            {saving ? <Spinner data-icon="inline-start" /> : null}
            Use {pluralize(chosen.length, "source")}
          </Button>
        </div>
      </div>
    </>
  )
}

/** Chooses which indexed documents a chat answers from. */
function DocumentPicker({
  open,
  onOpenChange,
  documents,
  selected,
  onConfirm,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  documents: DocumentChoice[]
  selected: string[]
  /** Closes the picker unless it resolves to an error message. */
  onConfirm: (ids: string[]) => Promise<string | undefined> | undefined
}) {
  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Choose from Library"
      description="Pick the documents Docsy should answer from."
      className="gap-0 sm:max-w-xl"
    >
      {/* Mounted on opening, so it starts from the current selection. */}
      <PickerContent
        documents={documents}
        initial={selected}
        onCancel={() => onOpenChange(false)}
        onConfirm={async (ids) => {
          const error = await onConfirm(ids)
          if (!error) onOpenChange(false)
          return error
        }}
      />
    </CommandDialog>
  )
}

export { DocumentPicker }
