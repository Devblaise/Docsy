// Auth screens open as a dialog on the landing page. Server code, the proxy and
// OAuth errors reach them through query parameters: /?auth=sign-in&next=/dashboard

export const AUTH_VIEWS = ["sign-in", "sign-up"] as const
export type AuthView = (typeof AUTH_VIEWS)[number]

/** One-off messages shown at the top of the dialog after a redirect. */
export const AUTH_NOTICES = {
  "session-required": "Sign in to continue.",
} as const
export type AuthNotice = keyof typeof AUTH_NOTICES

/** Where people land after signing in, unless they were sent from elsewhere. */
export const DEFAULT_SIGNED_IN_PATH = "/dashboard"

/** Where signed-in users without an organization name their workspace. */
export const ONBOARDING_PATH = "/onboarding"

/** Account settings, linked from the dashboard's account menu. */
export const MANAGE_ACCOUNT_PATH = "/dashboard/settings"

export function isAuthView(value: unknown): value is AuthView {
  return AUTH_VIEWS.includes(value as AuthView)
}

/**
 * Accepts only same-site relative paths, so a crafted `next` parameter can't
 * send someone to another website after they sign in (open redirect).
 */
export function safeRedirectPath(value: string | null | undefined) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return DEFAULT_SIGNED_IN_PATH
  }
  if (value.includes("\\")) return DEFAULT_SIGNED_IN_PATH
  return value
}

export function authRedirectPath(
  view: AuthView,
  params: { next?: string; notice?: AuthNotice } = {}
) {
  const search = new URLSearchParams({ auth: view })
  if (params.next) search.set("next", params.next)
  if (params.notice) search.set("notice", params.notice)
  return `/?${search}`
}
