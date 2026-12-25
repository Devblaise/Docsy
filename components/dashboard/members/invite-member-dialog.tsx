"use client"

import { UserPlusIcon } from "lucide-react"
import { useActionState, useState } from "react"

import {
  inviteMember,
  type InviteState,
} from "@/app/(dashboard)/dashboard/members/actions"
import { CopyInviteLink } from "@/components/dashboard/members/copy-invite-link"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import {
  INVITATION_DAYS,
  organizationRoles,
  type OrganizationRole,
} from "@/lib/organization-roles"

/** Mounted only while the dialog is open, so it starts empty each time. */
function InviteForm({ roles }: { roles: OrganizationRole[] }) {
  const [email, setEmail] = useState("")
  const [role, setRole] = useState<OrganizationRole>("member")
  const [state, formAction, pending] = useActionState<InviteState, FormData>(
    inviteMember,
    {}
  )

  if (state.invitation) {
    return (
      <>
        <DialogHeader>
          <DialogTitle>Share the invite link</DialogTitle>
          <DialogDescription>
            Send this link to {state.invitation.email}. It works for{" "}
            {INVITATION_DAYS} days, and only when they sign in with that
            address.
          </DialogDescription>
        </DialogHeader>
        <CopyInviteLink
          invitationId={state.invitation.id}
          email={state.invitation.email}
        />
      </>
    )
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>Invite a member</DialogTitle>
        <DialogDescription>
          You&apos;ll get a link to send them. Docsy doesn&apos;t send emails
          yet.
        </DialogDescription>
      </DialogHeader>
      <form action={formAction}>
        <FieldGroup>
          <Field data-invalid={state.error ? true : undefined}>
            <FieldLabel htmlFor="invite-email">Email address</FieldLabel>
            <Input
              id="invite-email"
              name="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="ada@company.com"
              autoComplete="off"
              required
              aria-invalid={state.error ? true : undefined}
            />
            {state.error ? (
              <FieldError>{state.error}</FieldError>
            ) : (
              <FieldDescription>
                The one on their Google or GitHub account.
              </FieldDescription>
            )}
          </Field>
          <Field>
            <FieldLabel htmlFor="invite-role">Role</FieldLabel>
            <Select
              name="role"
              value={role}
              onValueChange={(value) => value && setRole(value)}
              items={roles.map((id) => ({
                value: id,
                label: organizationRoles[id].label,
              }))}
            >
              <SelectTrigger id="invite-role">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {roles.map((id) => (
                    <SelectItem key={id} value={id}>
                      {organizationRoles[id].label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
            <FieldDescription>
              {organizationRoles[role].description}.
            </FieldDescription>
          </Field>
          <Button type="submit" size="lg" disabled={pending}>
            {pending ? <Spinner data-icon="inline-start" /> : null}
            Create invite link
          </Button>
        </FieldGroup>
      </form>
    </>
  )
}

function InviteMemberDialog({ roles }: { roles: OrganizationRole[] }) {
  return (
    <Dialog>
      <DialogTrigger render={<Button size="lg" />}>
        <UserPlusIcon data-icon="inline-start" />
        Invite member
      </DialogTrigger>
      <DialogContent>
        <InviteForm roles={roles} />
      </DialogContent>
    </Dialog>
  )
}

export { InviteMemberDialog }
