// Organization name rules, shared by the onboarding form and its server action.

export const ORGANIZATION_NAME_MIN_LENGTH = 2
export const ORGANIZATION_NAME_MAX_LENGTH = 64

/** Trims and collapses runs of whitespace: "  Meridian   Capital " → "Meridian Capital". */
export function normalizeOrganizationName(value: string) {
  return value.trim().replace(/\s+/g, " ")
}

/** An error message, or null when the (normalized) name is fine. */
export function validateOrganizationName(name: string) {
  if (name.length < ORGANIZATION_NAME_MIN_LENGTH) {
    return `Enter a name with at least ${ORGANIZATION_NAME_MIN_LENGTH} characters.`
  }
  if (name.length > ORGANIZATION_NAME_MAX_LENGTH) {
    return `Keep the name under ${ORGANIZATION_NAME_MAX_LENGTH} characters.`
  }
  return null
}
