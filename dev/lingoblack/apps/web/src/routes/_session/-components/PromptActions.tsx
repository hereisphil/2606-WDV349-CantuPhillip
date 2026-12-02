import type { JSX } from "react"
import { AnswerForm } from "./AnswerForm"
import { KnownButton } from "./KnownButton"
import { RevealButton } from "./RevealButton"
import { useActiveTime } from "./use-active-time"

type PromptActionsProps = {
  /** BCP 47 tag the learner types in. */
  answerLanguage: string
  onSubmit: (answer: string, elapsedMs: number | null) => void
  onReveal: (elapsedMs: number | null) => void
  /** Only for a new word (`canMarkKnown`): "I already know it". */
  onKnow?: ((elapsedMs: number | null) => void) | undefined
}

/**
 * The ways past a prompt: type an answer, reveal it, or say a new word is
 * known. Mount one per card (keyed by card id) so the timer starts with it.
 */
export function PromptActions({
  answerLanguage,
  onSubmit,
  onReveal,
  onKnow,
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
      <div className="flex flex-col gap-2">
        <RevealButton
          onReveal={() => {
            onReveal(elapsedMs())
          }}
        />
        {onKnow === undefined ? null : (
          <KnownButton
            onKnow={() => {
              onKnow(elapsedMs())
            }}
          />
        )}
      </div>
    </>
  )
}
