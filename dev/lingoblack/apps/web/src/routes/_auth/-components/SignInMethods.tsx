import { useEffect, useEffectEvent, useReducer, type JSX } from "react"
import { useQuery } from "@tanstack/react-query"
import {
  signInMethodReducer,
  startSignInMethod,
  type SignInMethod,
} from "@workspace/core/form/sign-in-method-reducer"
import { Button } from "@workspace/ui/components/button"
import { KeyRound } from "lucide-react"
import {
  signInWithGoogle,
  signInWithPasskey,
  signUpWithGoogle,
  type AuthResult,
  type GooglePaths,
} from "@/lib/auth"
import { refusalMessage } from "@/lib/auth-messages"
import { signInMethodsQuery } from "@/lib/queries"

const messages = {
  or: "or",
  google: {
    signIn: "Continue with Google",
    signUp: "Sign up with Google",
    working: "Opening Google…",
  },
  passkey: {
    signIn: "Sign in with a passkey",
    working: "Waiting for your passkey…",
  },
} as const

type SignInProps = {
  mode: "signIn"
  paths: GooglePaths
  /** Runs once a passkey opened a session. Google leaves the page instead. */
  onSignedIn: () => Promise<void>
}

type SignUpProps = {
  mode: "signUp"
  paths: GooglePaths & { newUserCallbackURL: string }
  /** The invite and the Terms from the form, or the code that says what's missing. */
  signUpFields: () =>
    { inviteCode: string; acceptedTermsVersion: string } | { missing: string }
}

/** True where this browser can use a passkey at all. */
function hasWebAuthn(): boolean {
  return typeof window !== "undefined" && "PublicKeyCredential" in window
}

/**
 * Signing in without the form (#107): Google, where the API has its keys, and
 * a passkey. `googleError` is the `?error=` Google's way back added.
 */
export function SignInMethods(
  props: (SignInProps | SignUpProps) & {
    googleError: string | undefined
    /** The form is sending: nothing here starts meanwhile. */
    disabled: boolean
  }
): JSX.Element | null {
  const { data: methods } = useQuery(signInMethodsQuery)
  const [state, dispatch] = useReducer(
    signInMethodReducer,
    props.googleError,
    startSignInMethod
  )
  const google = methods?.google === true
  const passkey = props.mode === "signIn" && hasWebAuthn()

  const run = (
    method: SignInMethod,
    start: () => Promise<AuthResult>
  ): void => {
    if (props.disabled || state.status === "working") return
    dispatch({ type: "STARTED", method })
    void start().then(async (result) => {
      if (!result.ok) {
        dispatch({ type: "FAILED", code: result.code })
        return
      }
      dispatch({ type: "SUCCEEDED" })
      if (method === "passkey" && props.mode === "signIn") {
        await props.onSignedIn()
      }
    })
  }

  const startGoogle = (): void => {
    if (props.mode === "signIn") {
      run("google", () => signInWithGoogle(props.paths))
      return
    }
    const fields = props.signUpFields()
    if ("missing" in fields) {
      // Checked here, so the learner never waits for a trip that can't work.
      run("google", () => Promise.resolve({ ok: false, code: fields.missing }))
      return
    }
    run("google", () => signUpWithGoogle(props.paths, fields))
  }

  if (!google && !passkey) return null
  const working = state.status === "working" ? state.method : null
  const locked = props.disabled || working !== null

  return (
    <div className="mt-6 flex flex-col gap-3">
      <p className="flex items-center gap-3 text-base text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
        {messages.or}
      </p>
      {google ? (
        <Button
          type="button"
          variant="outline"
          size="touch-lg"
          className="w-full"
          disabled={locked}
          onClick={startGoogle}
        >
          <GoogleMark />
          {working === "google"
            ? messages.google.working
            : messages.google[props.mode]}
        </Button>
      ) : null}
      {passkey && props.mode === "signIn" ? (
        <>
          <Button
            type="button"
            variant="outline"
            size="touch-lg"
            className="w-full"
            disabled={locked}
            onClick={() => {
              run("passkey", () => signInWithPasskey())
            }}
          >
            <KeyRound aria-hidden="true" />
            {working === "passkey"
              ? messages.passkey.working
              : messages.passkey.signIn}
          </Button>
          <PasskeyAutofill
            onSignedIn={props.onSignedIn}
            onRefused={(code) => {
              dispatch({ type: "AUTOFILL_REFUSED", code })
            }}
          />
        </>
      ) : null}
      {state.status === "failed" ? (
        <p role="alert" className="text-base text-destructive">
          {refusalMessage(state.code)}
        </p>
      ) : null}
    </div>
  )
}

/**
 * Offers the learner's passkeys in the email field's suggestions (the field's
 * `autoComplete` says `webauthn`). Waits quietly, and a button cancels it.
 */
function PasskeyAutofill({
  onSignedIn,
  onRefused,
}: {
  onSignedIn: () => Promise<void>
  /** Every failure; the reducer shows only a refused passkey. */
  onRefused: (code: string) => void
}): null {
  const signedIn = useEffectEvent(onSignedIn)
  const refused = useEffectEvent(onRefused)

  useEffect(() => {
    let live = true
    void (async () => {
      const ready =
        (await PublicKeyCredential.isConditionalMediationAvailable?.()) ?? false
      if (!ready || !live) return
      const result = await signInWithPasskey(true)
      if (!live) return
      if (result.ok) await signedIn()
      else refused(result.code)
    })()
    return () => {
      live = false
    }
  }, [])

  return null
}

/** Google's "G", in Google's own colors, as its sign-in guidelines ask. */
function GoogleMark(): JSX.Element {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className="size-5">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  )
}
