"use client"

import { useActionState, useState, useTransition } from "react"

import {
  removeAvatar,
  updateProfile,
  type FormState,
} from "@/app/(dashboard)/dashboard/settings/actions"
import { UserAvatar, type AvatarUser } from "@/components/shared/user-avatar"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Spinner } from "@/components/ui/spinner"
import {
  normalizeOrganizationName,
  ORGANIZATION_NAME_MAX_LENGTH,
} from "@/lib/organization-name"
import {
  normalizeProfileName,
  PROFILE_NAME_MAX_LENGTH,
} from "@/lib/profile-name"

const FORM_ID = "profile-form"

/**
 * Profile card (photo, name, organization, email) plus the Cancel / Save
 * buttons. `children` (the sign-in methods card) sits between them, as in
 * the mockup; the buttons reach the form through its id.
 */
function ProfileForm({
  user,
  organizationName,
  canEditOrganization,
  children,
}: {
  user: AvatarUser
  organizationName: string
  canEditOrganization: boolean
  children?: React.ReactNode
}) {
  const [name, setName] = useState(user.name)
  const [organization, setOrganization] = useState(organizationName)
  const [state, formAction, saving] = useActionState<FormState, FormData>(
    updateProfile,
    {}
  )
  const [avatarState, setAvatarState] = useState<FormState>({})
  const [removingAvatar, startRemovingAvatar] = useTransition()

  // Compared as the server will store them, so "Ada  Lovelace" isn't a change.
  const dirty =
    normalizeProfileName(name) !== user.name ||
    normalizeOrganizationName(organization) !== organizationName
  const fieldError = (field: FormState["field"]) =>
    state.status === "error" && state.field === field ? state.message : null
  const nameError = fieldError("name")
  const organizationError = fieldError("organization")
  const formError =
    state.status === "error" && !state.field ? state.message : null

  function reset() {
    setName(user.name)
    setOrganization(organizationName)
  }

  return (
    <>
      <Card className="[--card-spacing:--spacing(6)]">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Profile</CardTitle>
          <CardDescription>
            This information appears on your account and exports.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <div className="flex flex-wrap items-center gap-4">
            <UserAvatar user={user} className="size-16 text-xl" />
            {/* Needs file storage before photos can be uploaded. */}
            <Button variant="outline" disabled>
              Upload new
            </Button>
            <Button
              variant="outline"
              disabled={!user.image || removingAvatar}
              onClick={() =>
                startRemovingAvatar(async () => {
                  setAvatarState(await removeAvatar())
                })
              }
            >
              {removingAvatar ? <Spinner data-icon="inline-start" /> : null}
              Remove
            </Button>
            {avatarState.status === "error" ? (
              <FieldError className="basis-full">
                {avatarState.message}
              </FieldError>
            ) : null}
          </div>

          <Separator />

          <form id={FORM_ID} action={formAction}>
            <FieldGroup>
              <div className="grid gap-6 sm:grid-cols-2">
                <Field data-invalid={nameError ? true : undefined}>
                  <FieldLabel htmlFor="profile-name">Full name</FieldLabel>
                  <Input
                    id="profile-name"
                    name="name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    autoComplete="name"
                    maxLength={PROFILE_NAME_MAX_LENGTH}
                    required
                    aria-invalid={nameError ? true : undefined}
                    className="h-10"
                  />
                  {nameError ? <FieldError>{nameError}</FieldError> : null}
                </Field>
                <Field
                  data-invalid={organizationError ? true : undefined}
                  data-disabled={canEditOrganization ? undefined : true}
                >
                  <FieldLabel htmlFor="profile-organization">
                    Organization
                  </FieldLabel>
                  <Input
                    id="profile-organization"
                    // Read-only fields still submit; leave the name off so
                    // members don't send a value the server would ignore.
                    name={canEditOrganization ? "organization" : undefined}
                    value={organization}
                    onChange={(event) => setOrganization(event.target.value)}
                    autoComplete="organization"
                    maxLength={ORGANIZATION_NAME_MAX_LENGTH}
                    readOnly={!canEditOrganization}
                    aria-invalid={organizationError ? true : undefined}
                    className="h-10"
                  />
                  {organizationError ? (
                    <FieldError>{organizationError}</FieldError>
                  ) : !canEditOrganization ? (
                    <FieldDescription>
                      Only owners and admins can rename it.
                    </FieldDescription>
                  ) : null}
                </Field>
              </div>
              <Field>
                <FieldLabel htmlFor="profile-email">Email address</FieldLabel>
                <Input
                  id="profile-email"
                  type="email"
                  value={user.email}
                  readOnly
                  className="h-10"
                />
                <FieldDescription>
                  From the Google or GitHub account you sign in with.
                </FieldDescription>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>

      {children}

      <div className="flex flex-wrap items-center justify-end gap-3">
        <p
          role="status"
          className="mr-auto text-sm text-muted-foreground empty:hidden"
        >
          {state.status === "success" && !dirty ? state.message : null}
        </p>
        {formError ? (
          <FieldError className="mr-auto">{formError}</FieldError>
        ) : null}
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="h-10 px-4"
          disabled={!dirty || saving}
          onClick={reset}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          form={FORM_ID}
          size="lg"
          className="h-10 px-4"
          disabled={!dirty || saving}
        >
          {saving ? <Spinner data-icon="inline-start" /> : null}
          Save changes
        </Button>
      </div>
    </>
  )
}

export { ProfileForm }
