import type { JSX, ReactNode } from "react"
import {
  createFileRoute,
  Link,
  redirect as routerRedirect,
  useNavigate,
} from "@tanstack/react-router"
import type { QueryClient } from "@tanstack/react-query"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { createFormReducer } from "@workspace/core/form/form-reducer"
import { signUpSchema, TERMS_VERSION } from "@workspace/schemas/auth/sign-up"
import { Button } from "@workspace/ui/components/button"
import { ApiError } from "@/lib/api"
import { track } from "@/lib/analytics"
import { signUp, type AuthResult } from "@/lib/auth"
import { useFormatters } from "@/lib/formatters"
import { forgetInvite, keepInvite, keptInvite } from "@/lib/invite"
import { catalogCourseQuery, setCourseAdded } from "@/lib/queries"
import {
  courseIdOf,
  HOME_PATH,
  redirectViewer,
  safeReturnPath,
  startSession,
} from "@/lib/session"
import { AuthCard, authLinkClass } from "./-components/AuthCard"
import { AuthPreviewSwitcher } from "./-components/AuthPreviewSwitcher"
import { ConsentField } from "./-components/ConsentField"
import {
  isSignUpPreviewName,
  neverAnswers,
  previewState,
  signUpPreviews,
  type SignUpPreviewName,
} from "./-components/auth-previews"
import { FormField } from "./-components/FormField"
import { refusalMessage } from "./-components/auth-messages"
import { useAuthForm, validateWith } from "./-components/use-auth-form"
import { BRAND } from "@workspace/schemas/brand"
import { getSeo, seoHead } from "@/lib/seo"

type AuthSearch = {
  /** Where to go once signed in: a path on this site, checked by `safeReturnPath`. */
  redirect?: string | undefined
  /** The code from an invite link, which fills the field (#191). */
  invite?: string | undefined
  /** A development-only snapshot of the form (`auth-previews.ts`). */
  preview?: SignUpPreviewName | undefined
}

export const Route = createFileRoute("/_auth/signup")({
  validateSearch: (search: Record<string, unknown>): AuthSearch => ({
    redirect: safeReturnPath(search.redirect),
    invite:
      typeof search.invite === "string" && search.invite.trim() !== ""
        ? search.invite
        : undefined,
    preview:
      (import.meta.env.DEV || import.meta.env.VITE_A11Y_AUDIT === "1") &&
      isSignUpPreviewName(search.preview)
        ? search.preview
        : undefined,
  }),
  head: () => seoHead(getSeo("/signup")),
  // A preview opens even when signed in, so it can be checked any time.
  beforeLoad: async (args) => {
    // Kept for the tab, so it survives the trip through the catalog.
    keepInvite(args.search.invite)
    if (
      (import.meta.env.DEV || import.meta.env.VITE_A11Y_AUDIT === "1") &&
      args.search.preview !== undefined
    )
      return
    await redirectViewer(args, args.search.redirect)
    await requireCourse(args.context.queryClient, args.search.redirect)
  },
  component: SignUp,
})

/**
 * Every account starts from a course (#198): sign-up opens only when its
 * return path studies a published one. Otherwise, the catalog's welcome.
 */
async function requireCourse(
  queryClient: QueryClient,
  returnTo: string | undefined
): Promise<void> {
  const toWelcome = routerRedirect({
    to: "/courses",
    search: { welcome: true },
    replace: true,
  })
  const courseId = courseIdOf(returnTo)
  if (courseId === null) throw toWelcome
  try {
    await queryClient.ensureQueryData(catalogCourseQuery(courseId))
  } catch (error) {
    // No such course, or a draft. Anything else opens the form, which says so.
    if (error instanceof ApiError && error.code === "NOT_FOUND") throw toWelcome
  }
}

const messages = {
  title: "Create your account",
  description: "Learn words with pictures and stories.",
  nextCourse: "Next, you'll learn your first words in {course}.",
  name: "Display name",
  nameHint: "Shown next to the memory tips you share.",
  email: "Email address",
  password: "Password",
  passwordHint:
    "Use 8 or more characters. Include a capital letter, a lowercase letter and a symbol.",
  inviteCode: "Invite code",
  inviteCodeHint: `${BRAND.name} is invite-only during the beta. Your code is in your invitation.`,
  submit: "Create account",
  submitting: "Creating your account…",
  haveAccount: "Already have an account?",
  signIn: "Sign in",
  acceptTerms:
    "I am 13 or older, and I accept the <terms>Terms of Service</terms>.",
  privacy:
    "Read how we use your data in our <privacy>Privacy Policy</privacy>.",
} as const

type Field =
  "inviteCode" | "name" | "email" | "password" | "acceptedTermsVersion"

const inlineLinkClass =
  "font-semibold text-foreground underline underline-offset-4"

const reducer = createFormReducer<Field>(validateWith(signUpSchema))
// The box holds the Terms' version once ticked, so the form stays all strings.
const emptyForm = {
  inviteCode: "",
  name: "",
  email: "",
  password: "",
  acceptedTermsVersion: "",
}

/** Signs up, and forgets a kept invite code the API refused, so it is not offered again. */
async function signUpOnce(
  fields: Parameters<typeof signUp>[0]
): Promise<AuthResult> {
  const result = await signUp(fields)
  if (!result.ok && result.code === "INVITE_INVALID") forgetInvite()
  return result
}

/**
 * Adds the course sign-up led to. A failure still opens the session: the
 * first saved review adds the course too (#174).
 */
async function addCourse(courseId: string): Promise<void> {
  try {
    await setCourseAdded(courseId, true)
  } catch {
    // The session's first review is the fallback.
  }
}

const richTags = {
  terms: (chunk: string): ReactNode => (
    <Link to="/terms" target="_blank" className={inlineLinkClass}>
      {chunk}
    </Link>
  ),
  privacy: (chunk: string): ReactNode => (
    <Link to="/privacy" target="_blank" className={inlineLinkClass}>
      {chunk}
    </Link>
  ),
}

function SignUp(): JSX.Element {
  const { preview } = Route.useSearch()
  if (
    (import.meta.env.DEV || import.meta.env.VITE_A11Y_AUDIT === "1") &&
    preview !== undefined
  ) {
    return (
      <div className="flex w-full max-w-md flex-col items-center">
        <AuthPreviewSwitcher
          previews={signUpPreviews}
          current={preview}
          renderLink={(name, props) => (
            <Link
              from={Route.fullPath}
              to="."
              search={(search) => ({ ...search, preview: name })}
              {...props}
            />
          )}
        />
        {/* Keyed, so switching previews starts the form over. */}
        <SignUpForm key={preview} preview={preview} />
      </div>
    )
  }
  return <SignUpForm />
}

function SignUpForm({ preview }: { preview?: SignUpPreviewName }): JSX.Element {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { rich, format } = useFormatters()
  const { redirect, invite } = Route.useSearch()
  // The course sign-up leads to (#198), cached by the guard in `beforeLoad`.
  const courseId = courseIdOf(redirect)
  const { data: course } = useQuery({
    ...catalogCourseQuery(courseId ?? ""),
    enabled: courseId !== null,
  })
  const seeded =
    (import.meta.env.DEV || import.meta.env.VITE_A11Y_AUDIT === "1") &&
    preview !== undefined
      ? signUpPreviews[preview]
      : undefined
  const { state, dispatch, submit } = useAuthForm(
    reducer,
    // The link's code wins; otherwise one kept from a link opened earlier in this tab.
    { ...emptyForm, inviteCode: invite ?? keptInvite() },
    seeded === undefined ? signUpOnce : neverAnswers,
    async () => {
      forgetInvite()
      track({
        name: "signup_completed",
        properties: { course_id: courseId ?? "" },
      })
      await startSession(queryClient)
      // On the dashboard now, so a tab closed before any answer still finds it (#198).
      if (courseId !== null) {
        await addCourse(courseId)
        track({
          name: "course_added",
          properties: { course_id: courseId },
        })
      }
      await navigate({ href: redirect ?? HOME_PATH, replace: true })
    },
    seeded === undefined ? undefined : previewState(reducer, emptyForm, seeded)
  )

  // The fields stay locked after success, while the dashboard loads.
  const busy = state.status === "submitting" || state.status === "success"
  const fieldErrors = state.status === "idle" ? state.fieldErrors : {}

  return (
    <AuthCard
      title={messages.title}
      description={
        course === undefined
          ? messages.description
          : format(messages.nextCourse, { course: course.title })
      }
      returnTo={redirect}
    >
      <form className="flex flex-col gap-4" onSubmit={submit} noValidate>
        <FormField
          id="inviteCode"
          label={messages.inviteCode}
          type="text"
          autoComplete="off"
          spellCheck={false}
          value={state.fields.inviteCode}
          onChange={(value) => {
            dispatch({ type: "FIELD_CHANGED", field: "inviteCode", value })
          }}
          hint={messages.inviteCodeHint}
          errors={fieldErrors.inviteCode}
          disabled={busy}
        />
        <FormField
          id="name"
          label={messages.name}
          type="text"
          // Shown in public, so browsers offer a nickname, not a full legal name.
          autoComplete="nickname"
          value={state.fields.name}
          onChange={(value) => {
            dispatch({ type: "FIELD_CHANGED", field: "name", value })
          }}
          hint={messages.nameHint}
          errors={fieldErrors.name}
          disabled={busy}
        />
        <FormField
          id="email"
          label={messages.email}
          type="email"
          autoComplete="email"
          value={state.fields.email}
          onChange={(value) => {
            dispatch({ type: "FIELD_CHANGED", field: "email", value })
          }}
          errors={fieldErrors.email}
          disabled={busy}
        />
        <FormField
          id="password"
          label={messages.password}
          type="password"
          autoComplete="new-password"
          value={state.fields.password}
          onChange={(value) => {
            dispatch({ type: "FIELD_CHANGED", field: "password", value })
          }}
          hint={messages.passwordHint}
          errors={fieldErrors.password}
          disabled={busy}
        />
        <ConsentField
          id="acceptedTermsVersion"
          checked={state.fields.acceptedTermsVersion === TERMS_VERSION}
          onChange={(checked) => {
            dispatch({
              type: "FIELD_CHANGED",
              field: "acceptedTermsVersion",
              value: checked ? TERMS_VERSION : "",
            })
          }}
          errors={fieldErrors.acceptedTermsVersion}
          disabled={busy}
        >
          {rich(messages.acceptTerms, richTags)}
        </ConsentField>

        {state.status === "error" ? (
          <p role="alert" className="text-base text-destructive">
            {refusalMessage(state.code)}
          </p>
        ) : null}

        <Button
          type="submit"
          size="touch"
          className="mt-2 w-full"
          disabled={busy}
        >
          {busy ? messages.submitting : messages.submit}
        </Button>
      </form>

      {/* Links inside a sentence stay inline: only the page switch is a target. */}
      <p className="mt-4 text-center text-base text-muted-foreground">
        {rich(messages.privacy, richTags)}
      </p>

      <p className="mt-2 text-center text-base text-muted-foreground">
        {messages.haveAccount}{" "}
        <Link to="/signin" search={{ redirect }} className={authLinkClass}>
          {messages.signIn}
        </Link>
      </p>
    </AuthCard>
  )
}
