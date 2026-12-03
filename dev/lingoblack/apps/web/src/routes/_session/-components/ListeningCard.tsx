import { useEffect, useEffectEvent, useRef, type JSX, type Ref } from "react"
import { PronounceButton } from "./CardPrompt"
import { pronounceUnasked } from "./pronunciation"
import { promptIds } from "./prompt-ids"
import { useActiveTime } from "./use-active-time"
import type { StudyMode } from "@workspace/core/study/course-progress"
import type { StudyCard } from "./study-cards"

const messages = {
  mode: {
    review: "Review",
    learn: "Practice",
    practice: "Practice tricky words",
  },
  instruction: "Listen. What does it mean?",
  play: "Play the word",
} as const

type ListeningCardProps = {
  card: StudyCard
  mode: StudyMode
  /** BCP 47 tag of `card.term`, the voice it plays in. */
  learningLanguage: string
  /** Changes each time a card comes up, even the same word coming straight back, so it plays again. */
  appearance: string
  /** The study session moves focus here when a new word comes up. */
  ref?: Ref<HTMLElement>
}

/** A listening card's front (#246): no text from the word, a big button to hear it. Plays on appear and on press. */
// Mount one per appearance (keyed) so its clock starts with it.
export function ListeningCard({
  card,
  mode,
  learningLanguage,
  appearance,
  ref,
}: ListeningCardProps): JSX.Element {
  const activeMs = useActiveTime()
  // When the word first played, on this card's clock: the think time starts there.
  const firstPlayMs = useRef<number | null>(null)
  const onPlay = (): void => {
    firstPlayMs.current ??= activeMs() ?? 0
  }

  const onPlayUnasked = useEffectEvent(onPlay)
  useEffect(
    () => pronounceUnasked(card.term, learningLanguage, onPlayUnasked),
    [card.term, learningLanguage, appearance]
  )

  return (
    <section
      ref={ref}
      // Focusable by script only, so the next word can take focus from the dock's button.
      tabIndex={-1}
      aria-labelledby="session-mode"
      aria-describedby={promptIds.instruction}
      className="flex min-h-72 flex-col gap-6 rounded-xl border border-border bg-card p-6 outline-none sm:p-8"
    >
      <p
        id="session-mode"
        className="self-end text-sm font-semibold text-foreground"
      >
        {messages.mode[mode]}
      </p>
      <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
        <PronounceButton
          // Keyed so a new card starts with a fresh button, never a leftover spinner.
          key={card.cardId}
          text={card.term}
          lang={learningLanguage}
          large
          label={messages.play}
          onPlay={onPlay}
        />
        <p
          id={promptIds.instruction}
          className="font-heading text-2xl font-bold tracking-tight text-balance sm:text-3xl"
        >
          {messages.instruction}
        </p>
      </div>
    </section>
  )
}
