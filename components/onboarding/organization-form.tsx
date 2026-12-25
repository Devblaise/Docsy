"use client"

import { ArrowRightIcon } from "lucide-react"
import { useActionState, useState } from "react"

import {
  createOrganization,
  type CreateOrganizationState,
} from "@/app/(dashboard)/onboarding/actions"
import { OrganizationSetupLoader } from "@/components/onboarding/organization-setup-loader"
import { DocsyMark } from "@/components/shared/logo"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  normalizeOrganizationName,
  ORGANIZATION_NAME_MAX_LENGTH,
  validateOrganizationName,
} from "@/lib/organization-name"

const initialState: CreateOrganizationState = {}

/**
 * "Name your organization". While the server creates it, the form gives way to
 * the setup loader, which stays up until the dashboard has loaded.
 */
function OrganizationForm() {
  const [name, setName] = useState("")
  const [state, formAction, pending] = useActionState(
    createOrganization,
    initialState
  )

  const normalizedName = normalizeOrganizationName(name)
  const canSubmit = validateOrganizationName(normalizedName) === null

  if (pending) {
    return <OrganizationSetupLoader name={normalizedName} />
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-8 px-4 py-16 sm:py-24">
      <div className="flex flex-col gap-3">
        <DocsyMark className="mb-3 size-10 rounded-xl" />
        <h2 className="text-2xl font-semibold tracking-tight">
          Name your organization
        </h2>
        <p className="text-muted-foreground">
          This is your workspace for documents, chats, and teammates. You can
          change it later in Settings.
        </p>
      </div>

      <form action={formAction}>
        <FieldGroup>
          <Field data-invalid={state.error ? true : undefined}>
            <FieldLabel htmlFor="organization-name">
              Organization name
            </FieldLabel>
            <Input
              id="organization-name"
              name="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Meridian Capital"
              autoComplete="organization"
              maxLength={ORGANIZATION_NAME_MAX_LENGTH}
              required
              autoFocus
              aria-invalid={state.error ? true : undefined}
              aria-describedby={
                state.error ? "organization-name-error" : undefined
              }
              className="h-11"
            />
            {state.error ? (
              <FieldError id="organization-name-error">
                {state.error}
              </FieldError>
            ) : null}
          </Field>
          <Button
            type="submit"
            size="lg"
            className="h-11"
            disabled={!canSubmit}
          >
            Continue
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
        </FieldGroup>
      </form>
    </div>
  )
}

export { OrganizationForm }
