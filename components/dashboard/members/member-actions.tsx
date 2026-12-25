"use client"

import { EllipsisVerticalIcon, UserMinusIcon } from "lucide-react"
import { useState, useTransition } from "react"

import {
  changeMemberRole,
  removeMember,
} from "@/app/(dashboard)/dashboard/members/actions"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { FieldError } from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"
import {
  organizationRoles,
  type OrganizationRole,
} from "@/lib/organization-roles"

type PendingChange =
  { type: "remove" } | { type: "role"; role: OrganizationRole }

/** Row menu: change role or remove. Both ask for confirmation. */
function MemberActions({
  memberId,
  name,
  role,
  roles,
}: {
  memberId: string
  name: string
  role: string
  roles: OrganizationRole[]
}) {
  const [open, setOpen] = useState(false)
  const [change, setChange] = useState<PendingChange>({ type: "remove" })
  const [error, setError] = useState<string | null>(null)
  const [saving, startSaving] = useTransition()

  function ask(next: PendingChange) {
    setChange(next)
    setError(null)
    setOpen(true)
  }

  function confirm() {
    startSaving(async () => {
      const result =
        change.type === "remove"
          ? await removeMember(memberId)
          : await changeMemberRole(memberId, change.role)
      if (result.error) setError(result.error)
      else setOpen(false)
    })
  }

  const newRole = change.type === "role" ? organizationRoles[change.role] : null

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="ghost" size="icon" aria-label={`Manage ${name}`} />
          }
        >
          <EllipsisVerticalIcon />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Role</DropdownMenuLabel>
            <DropdownMenuRadioGroup
              value={role}
              onValueChange={(value: OrganizationRole) => {
                if (value !== role) ask({ type: "role", role: value })
              }}
            >
              {roles.map((id) => (
                <DropdownMenuRadioItem key={id} value={id} closeOnClick>
                  {organizationRoles[id].label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem
              variant="destructive"
              onClick={() => ask({ type: "remove" })}
            >
              <UserMinusIcon />
              Remove
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog
        open={open}
        onOpenChange={(next) => !saving && setOpen(next)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {newRole
                ? `Change ${name}'s role to ${newRole.label}?`
                : `Remove ${name}?`}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {newRole
                ? `${newRole.label}: ${newRole.description.toLowerCase()}.`
                : "They lose access to this organization right away. You can invite them again later."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {error ? <FieldError>{error}</FieldError> : null}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={saving}>Cancel</AlertDialogCancel>
            <Button
              variant={newRole ? "default" : "destructive"}
              disabled={saving}
              onClick={confirm}
            >
              {saving ? <Spinner data-icon="inline-start" /> : null}
              {newRole ? "Change role" : "Remove"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

export { MemberActions }
