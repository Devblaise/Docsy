// Turns Better Auth / OAuth error codes into short, human messages. OAuth
// errors arrive as ?error=<code> after a failed provider redirect.

const messages: Record<string, string> = {
  access_denied: "Sign-in was cancelled.",
  account_not_linked:
    "That email is already registered with another sign-in method. Use that one instead.",
  unable_to_link_account:
    "We couldn't link that account. Try the sign-in method you used before.",
  email_not_found:
    "We couldn't get an email address from that provider. Make sure your account has a verified email.",
  state_mismatch: "Your sign-in session expired. Please try again.",
  state_not_found: "Your sign-in session expired. Please try again.",
  oauth_provider_not_found: "That sign-in option isn't available right now.",
}

const FALLBACK = "Something went wrong. Please try again."

export function authErrorMessage(
  error: { code?: string; status?: number } | string | null | undefined
) {
  if (!error) return FALLBACK
  if (typeof error === "string") return messages[error] ?? FALLBACK
  if (error.status === 429) {
    return "Too many attempts. Wait a minute and try again."
  }
  return (error.code && messages[error.code]) ?? FALLBACK
}
