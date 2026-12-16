/**
 * A sign-in without the form (#107): Google, or a passkey. One at a time, and
 * the learner can't start another while one is out.
 */
export type SignInMethod = "google" | "passkey"

export type SignInMethodState =
  | { readonly status: "idle" }
  | { readonly status: "working"; readonly method: SignInMethod }
  | {
      readonly status: "failed"
      readonly method: SignInMethod
      /** A refusal code; the app maps it to copy. */
      readonly code: string
    }

export type SignInMethodEvent =
  | { readonly type: "STARTED"; readonly method: SignInMethod }
  | { readonly type: "FAILED"; readonly code: string }
  /** It worked: the page is leaving, for Google or the next screen. */
  | { readonly type: "SUCCEEDED" }
  /** The passkey offered in the email field's suggestions didn't sign in. */
  | { readonly type: "AUTOFILL_REFUSED"; readonly code: string }

// The API's answers to a passkey the learner picked. Anything else means
// autofill ended with none picked, and stays quiet.
const PICKED_PASSKEY_REFUSALS: ReadonlySet<string> = new Set([
  "PASSKEY_NOT_FOUND",
  "AUTHENTICATION_FAILED",
])

export const idleSignInMethod: SignInMethodState = { status: "idle" }

/** Google's way back put a refusal in the URL: show it as Google's. */
export function startSignInMethod(
  googleError: string | undefined
): SignInMethodState {
  return googleError === undefined
    ? idleSignInMethod
    : { status: "failed", method: "google", code: googleError }
}

export function signInMethodReducer(
  state: SignInMethodState,
  event: SignInMethodEvent
): SignInMethodState {
  switch (event.type) {
    case "STARTED":
      return state.status === "working"
        ? state
        : { status: "working", method: event.method }
    case "FAILED":
      return state.status === "working"
        ? { status: "failed", method: state.method, code: event.code }
        : state
    case "AUTOFILL_REFUSED":
      return state.status === "working" ||
        !PICKED_PASSKEY_REFUSALS.has(event.code)
        ? state
        : { status: "failed", method: "passkey", code: event.code }
    case "SUCCEEDED":
      // Stays working: the fields stay locked while the page leaves.
      return state
    default:
      return state
  }
}
