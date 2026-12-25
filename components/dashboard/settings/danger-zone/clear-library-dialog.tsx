"use client"

import { useState, useTransition } from "react"

import { clearLibrary } from "@/app/(dashboard)/dashboard/library/actions"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { FieldError } from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"
import { pluralize } from "@/lib/format"

/** "Clear library" with a confirmation that says how much goes. */
function ClearLibraryDialog({
  documentCount,
  className,
}: {
  documentCount: number
  className?: string
}) {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [clearing, startClearing] = useTransition()

  function confirm() {
    startClearing(async () => {
      const result = await clearLibrary()
      if (result.error) setError(result.error)
      else setOpen(false)
    })
  }

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (clearing) return
        setOpen(next)
        setError(null)
      }}
    >
      <AlertDialogTrigger
        disabled={documentCount === 0}
        render={<Button variant="outline" className={className} />}
      >
        Clear library
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            Delete {pluralize(documentCount, "document")}?
          </AlertDialogTitle>
          <AlertDialogDescription>
            This empties the library for everyone in your organization. It
            can&apos;t be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error ? <FieldError>{error}</FieldError> : null}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={clearing}>Cancel</AlertDialogCancel>
          <Button variant="destructive" disabled={clearing} onClick={confirm}>
            {clearing ? <Spinner data-icon="inline-start" /> : null}
            Clear library
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

export { ClearLibraryDialog }
