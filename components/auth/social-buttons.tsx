"use client"

import { useState } from "react"

import { GitHubIcon, GoogleIcon } from "@/components/auth/provider-icons"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { authErrorMessage } from "@/lib/auth/errors"
import { signIn } from "@/lib/auth/client"
import { authRedirectPath } from "@/lib/auth/redirects"

const providers = [
  { id: "google", label: "Google", Icon: GoogleIcon },
  { id: "github", label: "GitHub", Icon: GitHubIcon },
] as const

type ProviderId = (typeof providers)[number]["id"]

/**
 * "Continue with Google / GitHub", the only ways to sign in. OAuth leaves the
 * page, so success never returns here.
 */
function SocialButtons({
  next,
  disabled,
  onError,
}: {
  next: string
  disabled?: boolean
  onError: (message: string) => void
}) {
  const [pending, setPending] = useState<ProviderId | null>(null)

  async function handleClick(provider: ProviderId, label: string) {
    setPending(provider)
    const { error } = await signIn.social({
      provider,
      callbackURL: next,
      newUserCallbackURL: next,
      // Better Auth appends &error=<code> to this URL.
      errorCallbackURL: authRedirectPath("sign-in", { next }),
    })
    if (error) {
      setPending(null)
      onError(
        error.code === "PROVIDER_NOT_FOUND"
          ? `${label} sign-in isn't available right now. Try the other option.`
          : authErrorMessage(error)
      )
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {providers.map(({ id, label, Icon }) => (
        <Button
          key={id}
          type="button"
          variant="outline"
          className="h-10 gap-2.5 text-sm"
          disabled={disabled || pending !== null}
          onClick={() => handleClick(id, label)}
        >
          {pending === id ? (
            <Spinner data-icon="inline-start" />
          ) : (
            <Icon data-icon="inline-start" className="size-4" />
          )}
          Continue with {label}
        </Button>
      ))}
    </div>
  )
}

export { SocialButtons }
