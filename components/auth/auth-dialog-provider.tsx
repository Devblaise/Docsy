"use client"

import { createContext, use, useCallback, useEffect, useState } from "react"

import { AuthDialog, type AuthDialogState } from "@/components/auth/auth-dialog"
import type { AuthMessage } from "@/components/auth/auth-message"
import { authErrorMessage } from "@/lib/auth/errors"
import {
  AUTH_NOTICES,
  type AuthNotice,
  type AuthView,
  isAuthView,
  safeRedirectPath,
} from "@/lib/auth/redirects"

type OpenAuth = (
  view: AuthView,
  options?: { next?: string; message?: AuthMessage | null }
) => void

const AuthDialogContext = createContext<{ openAuth: OpenAuth } | null>(null)

/** Opens the sign-in / sign-up dialog from anywhere inside the provider. */
function useAuthDialog() {
  const context = use(AuthDialogContext)
  if (!context) {
    throw new Error("useAuthDialog must be used inside <AuthDialogProvider>")
  }
  return context
}

const AUTH_PARAMS = ["auth", "next", "notice", "error"]

function noticeMessage(notice: string | null): AuthMessage | null {
  if (!notice || !(notice in AUTH_NOTICES)) return null
  return { variant: "info", text: AUTH_NOTICES[notice as AuthNotice] }
}

/**
 * Holds the one auth dialog for the marketing pages. Buttons open it through
 * useAuthDialog(); redirects open it with ?auth=sign-in&next=…&notice=….
 */
function AuthDialogProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthDialogState>({
    open: false,
    view: "sign-in",
    next: safeRedirectPath(null),
    message: null,
  })

  const openAuth = useCallback<OpenAuth>((view, options = {}) => {
    setState({
      open: true,
      view,
      next: safeRedirectPath(options.next),
      message: options.message ?? null,
    })
  }, [])

  // Open the dialog when the page was reached through an auth redirect, then
  // drop the auth parameters so a refresh or shared link doesn't reopen it.
  useEffect(() => {
    const url = new URL(window.location.href)
    const view = url.searchParams.get("auth")
    if (!isAuthView(view)) return

    const error = url.searchParams.get("error")
    // Reading the URL is syncing from an external system, and it has to run
    // after hydration: the server always renders the dialog closed.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    openAuth(view, {
      next: url.searchParams.get("next") ?? undefined,
      message: error
        ? { variant: "error", text: authErrorMessage(error) }
        : noticeMessage(url.searchParams.get("notice")),
    })

    for (const param of AUTH_PARAMS) url.searchParams.delete(param)
    window.history.replaceState(window.history.state, "", url)
  }, [openAuth])

  return (
    <AuthDialogContext value={{ openAuth }}>
      {children}
      <AuthDialog state={state} onStateChange={setState} />
    </AuthDialogContext>
  )
}

export { AuthDialogProvider, useAuthDialog }
