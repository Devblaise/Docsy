"use client"

import { useActionState, useState } from "react"

import {
  deleteAccount,
  type FormState,
} from "@/app/(dashboard)/dashboard/settings/actions"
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
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

/** Solid red, as in the mockup; the shadcn destructive variant is a soft tint. */
const solidDestructive =
  "bg-destructive text-white hover:bg-destructive/90 focus-visible:ring-destructive/30"

/**
 * "Delete account" with a confirmation step: the user types their email,
 * so a stray click can't delete everything.
 */
function DeleteAccountDialog({ email }: { email: string }) {
  const [open, setOpen] = useState(false)
  const [confirmation, setConfirmation] = useState("")
  const [state, formAction, deleting] = useActionState<FormState, FormData>(
    deleteAccount,
    {}
  )

  const confirmed = confirmation.trim().toLowerCase() === email.toLowerCase()
  const fieldError =
    state.status === "error" && state.field === "confirmation"
      ? state.message
      : null
  const formError =
    state.status === "error" && !state.field ? state.message : null

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        // Keep it open while the account is being deleted.
        if (deleting) return
        setOpen(next)
        if (!next) setConfirmation("")
      }}
    >
      <AlertDialogTrigger
        render={
          <Button size="lg" className={cn("h-10 px-4", solidDestructive)} />
        }
      >
        Delete account
      </AlertDialogTrigger>
      <AlertDialogContent className="sm:max-w-md">
        <form action={formAction} className="grid gap-4">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete your account?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes your account, documents, and chat
              history, and any organization where you are the only member. It
              can&apos;t be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <Field data-invalid={fieldError ? true : undefined}>
            <FieldLabel htmlFor="delete-confirmation">
              Type <span className="font-mono">{email}</span> to confirm
            </FieldLabel>
            <Input
              id="delete-confirmation"
              name="confirmation"
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
              autoComplete="off"
              spellCheck={false}
              aria-invalid={fieldError ? true : undefined}
            />
            {fieldError ? <FieldError>{fieldError}</FieldError> : null}
          </Field>
          {formError ? <FieldError>{formError}</FieldError> : null}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <Button
              type="submit"
              className={solidDestructive}
              disabled={!confirmed || deleting}
            >
              {deleting ? <Spinner data-icon="inline-start" /> : null}
              Delete account
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  )
}

export { DeleteAccountDialog }
