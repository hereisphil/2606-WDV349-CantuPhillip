import { useEffect, useRef, useState, type JSX } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { createFormReducer } from "@workspace/core/form/form-reducer"
import { renameSchema } from "@workspace/schemas/auth/profile"
import { Button } from "@workspace/ui/components/button"
import { Heading } from "@workspace/ui/components/heading"
import { FormField } from "@/components/form-field"
import { useViewer } from "@/components/session-provider"
import { rename } from "@/lib/auth"
import { refusalMessage } from "@/lib/auth-messages"
import { sessionQuery } from "@/lib/queries"
import { useAuthForm, validateWith } from "@/lib/use-auth-form"

const messages = {
  heading: "Name",
  label: "Display name",
  hint: "Shown next to the memory tips you share.",
  submit: "Save name",
  submitting: "Saving…",
  saved: "Your new name is saved.",
} as const

type Field = "name"

const reducer = createFormReducer<Field>(validateWith(renameSchema))

/**
 * Renames the learner (#244). Once saved, the session is read again, so the
 * sidebar and the header show the new name with no reload.
 */
export function NameSection({ className }: { className: string }): JSX.Element {
  const viewer = useViewer()
  // Each save starts a fresh form holding the name as saved.
  const [saves, setSaves] = useState(0)
  const savedRef = useRef<HTMLParagraphElement>(null)

  // The form under the focus was just replaced, so focus says it is saved.
  useEffect(() => {
    if (saves > 0) savedRef.current?.focus()
  }, [saves])

  return (
    <section aria-labelledby="name-heading" className={className}>
      <Heading id="name-heading" level={2} size="3">
        {messages.heading}
      </Heading>
      <NameForm
        key={saves}
        name={viewer.displayName}
        onSaved={() => {
          setSaves((count) => count + 1)
        }}
      />
      <p
        ref={savedRef}
        role="status"
        tabIndex={-1}
        className="mt-3 text-base outline-none empty:hidden"
      >
        {saves > 0 ? messages.saved : ""}
      </p>
    </section>
  )
}

function NameForm({
  name,
  onSaved,
}: {
  name: string
  onSaved: () => void
}): JSX.Element {
  const queryClient = useQueryClient()
  const { state, dispatch, submit } = useAuthForm(
    reducer,
    { name },
    // The name as the schema tidied it, so the menu shows what was saved.
    (fields) => rename(renameSchema.parse(fields)),
    async () => {
      await queryClient.invalidateQueries({ queryKey: sessionQuery.queryKey })
      onSaved()
    }
  )
  const busy = state.status === "submitting" || state.status === "success"

  return (
    <form className="mt-4 flex flex-col gap-4" onSubmit={submit} noValidate>
      <FormField
        id="name"
        label={messages.label}
        type="text"
        // Shown in public, so browsers offer a nickname, not a full legal name.
        autoComplete="nickname"
        value={state.fields.name}
        onChange={(value) => {
          dispatch({ type: "FIELD_CHANGED", field: "name", value })
        }}
        hint={messages.hint}
        errors={state.status === "idle" ? state.fieldErrors.name : undefined}
        disabled={busy}
      />
      {state.status === "error" ? (
        <p role="alert" className="text-base text-destructive">
          {refusalMessage(state.code)}
        </p>
      ) : null}
      <Button type="submit" size="touch" className="self-start" disabled={busy}>
        {busy ? messages.submitting : messages.submit}
      </Button>
    </form>
  )
}
