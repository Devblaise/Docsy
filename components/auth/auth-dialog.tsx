"use client"

import {
  AuthMessageAlert,
  type AuthMessage,
} from "@/components/auth/auth-message"
import { SocialButtons } from "@/components/auth/social-buttons"
import { DocsyMark } from "@/components/shared/logo"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { AuthView } from "@/lib/auth/redirects"

type AuthDialogState = {
  open: boolean
  view: AuthView
  /** Where to go after signing in. Always a safe same-site path. */
  next: string
  message: AuthMessage | null
}

const copy = {
  "sign-in": {
    title: "Sign in to Docsy",
    description: "Welcome back — continue to your workspace",
    prompt: "Don't have an account?",
    switchTo: { view: "sign-up", label: "Sign up" },
  },
  "sign-up": {
    title: "Create your account",
    description: "to start chatting with your documents",
    prompt: "Already have an account?",
    switchTo: { view: "sign-in", label: "Sign in" },
  },
} as const satisfies Record<
  AuthView,
  {
    title: string
    description: string
    prompt: string
    switchTo: { view: AuthView; label: string }
  }
>

/**
 * Sign in and sign up both go through Google or GitHub: a new account is
 * created on first sign-in, so the two views differ only in their wording.
 */
function AuthDialog({
  state,
  onStateChange,
}: {
  state: AuthDialogState
  onStateChange: React.Dispatch<React.SetStateAction<AuthDialogState>>
}) {
  const { view, next, message } = state
  const text = copy[view]

  const navigate = (to: AuthView) =>
    onStateChange((s) => ({ ...s, view: to, message: null }))

  return (
    <Dialog
      open={state.open}
      onOpenChange={(open) => onStateChange((s) => ({ ...s, open }))}
    >
      <DialogContent className="max-h-[calc(100svh-2rem)] gap-0 overflow-y-auto p-0 sm:max-w-100">
        <div className="flex flex-col gap-6 px-6 pt-8 pb-7 sm:px-8">
          <DialogHeader className="items-center gap-2 text-center">
            <DocsyMark className="mb-3 size-10 rounded-xl" />
            <DialogTitle className="text-xl font-semibold tracking-tight">
              {text.title}
            </DialogTitle>
            <DialogDescription className="text-sm">
              {text.description}
            </DialogDescription>
          </DialogHeader>

          <AuthMessageAlert message={message} />

          <SocialButtons
            next={next}
            onError={(text) =>
              onStateChange((s) => ({
                ...s,
                message: { variant: "error", text },
              }))
            }
          />
        </div>

        <p className="border-t bg-muted/50 px-6 py-4 text-center text-sm text-muted-foreground">
          {text.prompt}{" "}
          <button
            type="button"
            onClick={() => navigate(text.switchTo.view)}
            className="rounded-sm font-medium text-brand transition-colors outline-none hover:text-brand/80 focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {text.switchTo.label}
          </button>
        </p>
      </DialogContent>
    </Dialog>
  )
}

export { AuthDialog }
export type { AuthDialogState }
