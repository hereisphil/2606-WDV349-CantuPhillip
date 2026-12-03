import type { JSX } from "react"
import { AnswerForm } from "./AnswerForm"
import { RevealButton } from "./RevealButton"
import { useActiveTime } from "./use-active-time"

type PromptActionsProps = {
  /** BCP 47 tag the learner types in. */
  answerLanguage: string
  onSubmit: (answer: string, elapsedMs: number | null) => void
  onReveal: (elapsedMs: number | null) => void
}

/** The ways past a prompt: type an answer, or reveal it. "I already know it" is on the meet card (#241). */
// Mount one per card (keyed by card id) so the timer starts with it.
export function PromptActions({
  answerLanguage,
  onSubmit,
  onReveal,
}: PromptActionsProps): JSX.Element {
  const elapsedMs = useActiveTime()
  return (
    <>
      <AnswerForm
        answerLanguage={answerLanguage}
        onSubmit={(answer) => {
          onSubmit(answer, elapsedMs())
        }}
      />
      <RevealButton
        onReveal={() => {
          onReveal(elapsedMs())
        }}
      />
    </>
  )
}
