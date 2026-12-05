import type { JSX } from "react"
import type { FormState } from "@workspace/core/form/form-reducer"
import { refusalMessage } from "@/lib/auth-messages"

/** Why the API refused an auth form, in a sentence. Nothing until it does. */
export function FormRefusal<Field extends string>({
  state,
}: {
  state: FormState<Field>
}): JSX.Element | null {
  if (state.status !== "error") return null
  return (
    <p role="alert" className="text-base text-destructive">
      {refusalMessage(state.code)}
    </p>
  )
}
