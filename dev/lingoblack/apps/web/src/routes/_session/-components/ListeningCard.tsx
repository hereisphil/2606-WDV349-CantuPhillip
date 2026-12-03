import { useEffect, useEffectEvent, useRef, type JSX, type Ref } from "react"
import { Eye } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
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
  flip: "Show answer",
  enterKey: "Enter",
} as const

/** Enter and Space already act on these when they have focus. */
const interactive =
  "a[href], button, input, textarea, select, summary, [role='button'], [contenteditable='true']"

/**
 * Enter or Space flips the card, like the amber button. A focused control keeps
 * both, so Space on the play button plays the word again.
 */
function useKeysFlip(onFlip: () => void): void {
  const onKeyDown = useEffectEvent((event: KeyboardEvent): void => {
    if (
      (event.key !== "Enter" && event.key !== " ") ||
      event.defaultPrevented ||
      event.isComposing ||
      // A key held down from the last card must not flip this one.
      event.repeat ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      event.shiftKey ||
      (event.target instanceof Element &&
        event.target.closest(interactive) !== null)
    ) {
      return
    }
    event.preventDefault()
    onFlip()
  })

  useEffect(() => {
    const listener = (event: KeyboardEvent): void => onKeyDown(event)
    window.addEventListener("keydown", listener)
    return () => {
      window.removeEventListener("keydown", listener)
    }
  }, [])
}

type ListeningCardProps = {
  card: StudyCard
  mode: StudyMode
  /** BCP 47 tag of `card.term`, the voice it plays in. */
  learningLanguage: string
  /** Changes each time a card comes up, even the same word coming straight back, so it plays again. */
  appearance: string
  /** Turns the card over. `elapsedMs` runs from the first play, `null` if the word never played. */
  onFlip: (elapsedMs: number | null) => void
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
  onFlip,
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

  const flip = (): void => {
    const now = activeMs()
    const start = firstPlayMs.current
    onFlip(now === null || start === null ? null : now - start)
  }
  useKeysFlip(flip)

  return (
    <>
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
      <Button
        variant="cta"
        size="touch-xl"
        className="relative gap-2.5 rounded-xl text-base font-semibold"
        aria-keyshortcuts="Enter Space"
        onKeyDown={(event) => {
          // A held key repeats a focused button's click: only the first press counts.
          if ((event.key === "Enter" || event.key === " ") && event.repeat) {
            event.preventDefault()
          }
        }}
        onClick={flip}
      >
        <Eye aria-hidden="true" className="size-5" />
        {messages.flip}
        {/* Shortcut hint only on hover or keyboard focus, and only with a mouse or trackpad, as in the docks. */}
        <kbd
          aria-hidden="true"
          className="pointer-events-none absolute end-3 hidden rounded border border-border bg-muted px-1.5 py-0.5 font-sans text-sm font-medium text-muted-foreground opacity-0 transition-opacity group-hover/button:opacity-100 group-focus-visible/button:opacity-100 motion-reduce:transition-none pointer-fine:block"
        >
          {messages.enterKey}
        </kbd>
      </Button>
    </>
  )
}
