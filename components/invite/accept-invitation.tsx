"use client"

import { useActionState } from "react"

import {
  acceptInvitation,
  type AcceptInvitationState,
} from "@/app/(dashboard)/invite/[id]/actions"
import { Button } from "@/components/ui/button"
import { FieldError } from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"

function AcceptInvitation({ invitationId }: { invitationId: string }) {
  const [state, formAction, pending] = useActionState<AcceptInvitationState>(
    () => acceptInvitation(invitationId),
    {}
  )

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <Button type="submit" size="lg" className="h-11" disabled={pending}>
        {pending ? <Spinner data-icon="inline-start" /> : null}
        Accept invitation
      </Button>
      {state.error ? <FieldError>{state.error}</FieldError> : null}
    </form>
  )
}

export { AcceptInvitation }
