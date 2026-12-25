"use client"

import { useState, useTransition } from "react"

import { cancelInvitation } from "@/app/(dashboard)/dashboard/members/actions"
import { CopyInviteLink } from "@/components/dashboard/members/copy-invite-link"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { FieldError } from "@/components/ui/field"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
} from "@/components/ui/item"
import { Spinner } from "@/components/ui/spinner"
import { formatDate } from "@/lib/format"
import { roleLabel } from "@/lib/organization-roles"

type PendingInvitation = {
  id: string
  email: string
  role: string | null
  expiresAt: Date
}

function InvitationRow({ invitation }: { invitation: PendingInvitation }) {
  const { id, email, role, expiresAt } = invitation
  const [error, setError] = useState<string | null>(null)
  const [canceling, startCanceling] = useTransition()

  return (
    <Item
      role="listitem"
      className="rounded-none border-0 border-border px-5 py-4 not-last:border-b"
    >
      <ItemContent className="min-w-48">
        <ItemTitle>{email}</ItemTitle>
        <ItemDescription>
          {roleLabel(role ?? "member")} · expires {formatDate(expiresAt)}
        </ItemDescription>
        {error ? <FieldError>{error}</FieldError> : null}
      </ItemContent>
      <ItemActions>
        <CopyInviteLink invitationId={id} email={email} />
        <Button
          variant="ghost"
          disabled={canceling}
          aria-label={`Cancel invitation for ${email}`}
          onClick={() =>
            startCanceling(async () => {
              setError((await cancelInvitation(id)).error ?? null)
            })
          }
        >
          {canceling ? <Spinner data-icon="inline-start" /> : null}
          Cancel
        </Button>
      </ItemActions>
    </Item>
  )
}

function PendingInvitations({
  invitations,
}: {
  invitations: PendingInvitation[]
}) {
  return (
    <Card className="gap-0 py-0">
      <CardHeader className="gap-1 border-b px-5 py-4!">
        <CardTitle>Pending invitations</CardTitle>
        <CardDescription>
          Each link only works for the address it was made for.
        </CardDescription>
      </CardHeader>
      <ItemGroup className="gap-0">
        {invitations.map((invitation) => (
          <InvitationRow key={invitation.id} invitation={invitation} />
        ))}
      </ItemGroup>
    </Card>
  )
}

export { PendingInvitations }
