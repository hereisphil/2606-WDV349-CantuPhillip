import { BRAND } from "@workspace/schemas/brand"

/**
 * Copy for each code the auth routes can refuse with. The API sends codes,
 * never sentences, so this is the one place to translate (docs/i18n.md).
 */
const refusals: Partial<Record<string, string>> = {
  // One sentence for both, so the form never says which part was wrong.
  INVALID_EMAIL_OR_PASSWORD: "That email or password isn't right.",
  INVALID_EMAIL: "Enter a valid email address.",
  EMAIL_RESERVED: "Use an email address that can get mail.",
  EMAIL_TOO_LONG: "Use an email address of 254 characters or fewer.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL:
    "That email already has an account. Sign in instead.",
  PASSWORD_COMPROMISED:
    "That password appeared in a data breach. Choose another one.",
  PASSWORD_TOO_WEAK: "Add a capital letter, a lowercase letter and a symbol.",
  PASSWORD_TOO_SHORT: "Password must be at least 8 characters.",
  PASSWORD_TOO_LONG: "Use 128 characters or fewer.",
  NAME_RESERVED: `That name is kept for the ${BRAND.name} team. Choose another one.`,
  NAME_REQUIRED: "Enter your name.",
  NAME_TOO_LONG: "Use 64 characters or fewer.",
  // A password change from the profile page (#244).
  INVALID_PASSWORD: "That isn't your current password.",
  TERMS_NOT_ACCEPTED: "Check the box to accept the Terms of Service.",
  // One sentence for unknown, used and revoked codes, as the API sends one code.
  INVITE_INVALID:
    "That invite code doesn't work. Check it against your invitation.",
  RATE_LIMITED: "Too many tries. Wait a moment, then try again.",
  NETWORK_ERROR: `We couldn't reach ${BRAND.name}. Check your connection.`,
}

const fallback = "Something went wrong. Try again."

export function refusalMessage(code: string): string {
  return refusals[code] ?? fallback
}
