// Profile name rules, shared by the settings form and its server action.

export const PROFILE_NAME_MAX_LENGTH = 80

/** Trims and collapses runs of whitespace. */
export function normalizeProfileName(value: string) {
  return value.trim().replace(/\s+/g, " ")
}

/** An error message, or null when the (normalized) name is fine. */
export function validateProfileName(name: string) {
  if (!name) return "Enter your name."
  if (name.length > PROFILE_NAME_MAX_LENGTH) {
    return `Keep your name under ${PROFILE_NAME_MAX_LENGTH} characters.`
  }
  return null
}
