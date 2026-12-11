import type { AuthRefusalCode } from "@workspace/schemas/auth/refusal"
import { DISPLAY_NAME_MAX_LENGTH } from "@workspace/schemas/auth/display-name"
import {
  EMAIL_MAX_LENGTH,
  PASSWORD_TOO_LONG_MESSAGE,
  PASSWORD_TOO_SHORT_MESSAGE,
} from "@workspace/schemas/auth/sign-up"
import { BRAND } from "@workspace/schemas/brand"

import type { ClientRefusalCode } from "./auth"

/** Better Auth's own codes that these forms can meet (better-auth 1.7, pinned in package.json). */
type LibraryRefusalCode =
  | "INVALID_EMAIL_OR_PASSWORD"
  | "INVALID_EMAIL"
  | "INVALID_PASSWORD"
  | "PASSWORD_COMPROMISED"
  | "PASSWORD_TOO_LONG"
  | "PASSWORD_TOO_SHORT"
  | "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL"
  | "EMAIL_NOT_VERIFIED"
  | "INVALID_TOKEN"

/** Every code these forms have copy for. A typo in one fails typecheck. */
export type RefusalCode =
  AuthRefusalCode | LibraryRefusalCode | ClientRefusalCode

/**
 * Copy for each code the auth routes can refuse with. The API sends codes,
 * never sentences (docs/i18n.md). A code with no copy here gets `fallback`.
 */
const refusals: Partial<Record<RefusalCode, string>> = {
  // One sentence for both, so the form never says which part was wrong.
  INVALID_EMAIL_OR_PASSWORD: "That email or password isn't right.",
  INVALID_EMAIL: "Enter a valid email address.",
  EMAIL_RESERVED: "Use an email address that can get mail.",
  EMAIL_TOO_LONG: `Use an email address of ${String(EMAIL_MAX_LENGTH)} characters or fewer.`,
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL:
    "That email already has an account. Sign in instead.",
  PASSWORD_COMPROMISED:
    "That password appeared in a data breach. Choose another one.",
  PASSWORD_TOO_WEAK: "Add a capital letter, a lowercase letter and a symbol.",
  PASSWORD_TOO_SHORT: PASSWORD_TOO_SHORT_MESSAGE,
  PASSWORD_TOO_LONG: PASSWORD_TOO_LONG_MESSAGE,
  NAME_RESERVED: `That name is kept for the ${BRAND.name} team. Choose another one.`,
  NAME_REQUIRED: "Enter your name.",
  NAME_TOO_LONG: `Use ${String(DISPLAY_NAME_MAX_LENGTH)} characters or fewer.`,
  // A password change from the profile page (#244).
  INVALID_PASSWORD: "That isn't your current password.",
  TERMS_NOT_ACCEPTED: "Check the box to accept the Terms of Service.",
  // One sentence for unknown, used and revoked codes, as the API sends one code.
  INVITE_INVALID:
    "That invite code doesn't work. Check it against your invitation.",
  // Sign-in sends a new link with this answer, and opens /check-inbox (#175).
  EMAIL_NOT_VERIFIED: "Confirm your email first. We sent you a new link.",
  // A reset link that expired, was used, or was never real.
  INVALID_TOKEN: "That link has expired or doesn't work. Ask for a new one.",
  RATE_LIMITED: "Too many tries. Wait a moment, then try again.",
  NETWORK_ERROR: `We couldn't reach ${BRAND.name}. Check your connection.`,
}

const fallback = "Something went wrong. Try again."

export function refusalMessage(code: string): string {
  return (refusals as Partial<Record<string, string>>)[code] ?? fallback
}
