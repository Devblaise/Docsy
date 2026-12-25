"use client"

import { useState, useTransition } from "react"

import { clearChats } from "@/app/(dashboard)/dashboard/chats/actions"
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

/** "Clear history" with a confirmation that says how much goes. */
function ClearHistoryDialog({
  chatCount,
  className,
}: {
  chatCount: number
  className?: string
}) {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [clearing, startClearing] = useTransition()

  function confirm() {
    startClearing(async () => {
      const result = await clearChats()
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
        disabled={chatCount === 0}
        render={<Button variant="outline" className={className} />}
      >
        Clear history
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            Delete {pluralize(chatCount, "chat")}?
          </AlertDialogTitle>
          <AlertDialogDescription>
            This deletes all your chats in this organization. It can&apos;t be
            undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error ? <FieldError>{error}</FieldError> : null}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={clearing}>Cancel</AlertDialogCancel>
          <Button variant="destructive" disabled={clearing} onClick={confirm}>
            {clearing ? <Spinner data-icon="inline-start" /> : null}
            Clear history
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

export { ClearHistoryDialog }
