import type {
  ChangePasswordInput,
  RenameInput,
} from "@workspace/schemas/auth/profile"
import type { SignInInput } from "@workspace/schemas/auth/sign-in"
import type { SignUpInput } from "@workspace/schemas/auth/sign-up"
import { createAuthClient } from "better-auth/client"

/**
 * Sign-in through Better Auth's client, on the same-origin `/api/auth/*`
 * paths. An answer is a stable code, never a sentence: screens map it to copy.
 */
const client = createAuthClient()

/** Refusals made here, before or instead of an answer from the API. */
export type ClientRefusalCode = "RATE_LIMITED" | "NETWORK_ERROR"

export type AuthResult = { ok: true } | { ok: false; code: string }

const refused = (code: ClientRefusalCode): AuthResult => ({ ok: false, code })

/** The part of the client's answer this file reads. */
type ClientAnswer = {
  error: { code?: string | undefined; status: number } | null
}

async function resultOf(call: Promise<ClientAnswer>): Promise<AuthResult> {
  try {
    const { error } = await call
    if (error === null) return { ok: true }
    // The limiter answers 429 with no code of its own (apps/api/README.md).
    if (error.status === 429) return refused("RATE_LIMITED")
    return { ok: false, code: error.code ?? "UNKNOWN" }
  } catch {
    return refused("NETWORK_ERROR")
  }
}

/**
 * `POST /api/auth/sign-in/email`. Sets the session cookie on success. An unconfirmed
 * email answers `EMAIL_NOT_VERIFIED` and gets a link to `confirmedPath` (#175).
 */
export function signIn(
  fields: SignInInput,
  confirmedPath: string
): Promise<AuthResult> {
  return resultOf(
    client.signIn.email({ ...fields, callbackURL: confirmedPath })
  )
}

/**
 * `POST /api/auth/sign-up/email`. With account emails on, no session yet: the
 * emailed link ends at `confirmedPath` (#175). Terms must be `TERMS_VERSION`.
 */
export function signUp(
  fields: Readonly<Record<keyof SignUpInput, string>>,
  confirmedPath: string
): Promise<AuthResult> {
  return resultOf(
    client.signUp.email({ ...fields, callbackURL: confirmedPath })
  )
}

/**
 * `POST /api/auth/send-verification-email`: a new confirmation link. The API
 * answers the same whether or not the email has an account (#175).
 */
export function resendConfirmation(
  email: string,
  confirmedPath: string
): Promise<AuthResult> {
  return resultOf(
    client.sendVerificationEmail({ email, callbackURL: confirmedPath })
  )
}

/**
 * `POST /api/auth/request-password-reset`. The emailed link opens
 * `/reset-password` with its token. The same answer for any email (#175).
 */
export function requestPasswordReset(email: string): Promise<AuthResult> {
  return resultOf(
    client.requestPasswordReset({ email, redirectTo: "/reset-password" })
  )
}

/** `POST /api/auth/reset-password`. Signs out every device; then sign in again. */
export function resetPassword(
  token: string,
  newPassword: string
): Promise<AuthResult> {
  return resultOf(client.resetPassword({ token, newPassword }))
}

/** `POST /api/auth/sign-out`. Deletes the session on the server and clears the cookie. */
export function signOut(): Promise<AuthResult> {
  return resultOf(client.signOut())
}

/** `POST /api/auth/update-user`. Renames the signed-in learner (#244). */
export function rename(fields: RenameInput): Promise<AuthResult> {
  return resultOf(client.updateUser({ name: fields.name }))
}

/**
 * `POST /api/auth/change-password`. The API signs out every other device
 * whatever this sends, and gives this one a new session cookie (#244).
 */
export function changePassword(
  fields: ChangePasswordInput
): Promise<AuthResult> {
  return resultOf(
    client.changePassword({ ...fields, revokeOtherSessions: true })
  )
}
