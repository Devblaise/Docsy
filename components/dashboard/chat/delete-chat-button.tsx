"use client"

import { Trash2Icon } from "lucide-react"
import { useState, useTransition } from "react"

import { deleteChat } from "@/app/(dashboard)/dashboard/chats/actions"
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

/** Deletes a chat from the list, after a confirmation. */
function DeleteChatButton({ id, title }: { id: string; title: string }) {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string>()
  const [deleting, startDeleting] = useTransition()

  function confirm() {
    startDeleting(async () => {
      const result = await deleteChat(id)
      if (result.error) setError(result.error)
      else setOpen(false)
    })
  }

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (deleting) return
        setOpen(next)
        setError(undefined)
      }}
    >
      <AlertDialogTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Delete ${title}`}
            className="text-muted-foreground"
          />
        }
      >
        <Trash2Icon />
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this chat?</AlertDialogTitle>
          <AlertDialogDescription className="wrap-anywhere">
            “{title}” and its answers are deleted. Your documents stay. It
            can&apos;t be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error ? <FieldError>{error}</FieldError> : null}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
          <Button variant="destructive" disabled={deleting} onClick={confirm}>
            {deleting ? <Spinner data-icon="inline-start" /> : null}
            Delete
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

export { DeleteChatButton }
