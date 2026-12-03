import { useEffect, useState, type JSX, type Ref } from "react"
import { Volume2 } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Spinner } from "@workspace/ui/components/spinner"
import { cn } from "@workspace/ui/lib/utils"
import { useFormatters } from "@/lib/formatters"
import { canPronounce, pronounce, pronounceUnasked } from "./pronunciation"
import { promptIds } from "./prompt-ids"
import type { StudyMode } from "@workspace/core/study/course-progress"
import type { StudyCard } from "./study-cards"

const messages = {
  mode: {
    review: "Review",
    learn: "Learn new words",
    practice: "Practice tricky words",
  },
  // A learn session's steps (#241): meet a few new words, then practice them.
  meet: "New word {current} of {total}",
  learnPractice: "Practice",
  instruction: "What does this mean in {language}?",
  partOfSpeech: {
    noun: "Noun",
    verb: "Verb",
    adjective: "Adjective",
    adverb: "Adverb",
    phrase: "Phrase",
  },
  gender: {
    masculine: "Masculine",
    feminine: "Feminine",
    neuter: "Neuter",
  },
  grammarWithGender: "{partOfSpeech} · {gender}",
  pronounce: "Play pronunciation",
} as const

type CardPromptProps = {
  card: StudyCard
  mode: StudyMode
  /** BCP 47 tag of `card.term`. */
  learningLanguage: string
  /** BCP 47 tag the learner answers in. */
  answerLanguage: string
  /** Once the answer shows, or while a word is being met, the instruction to recall it goes away. */
  revealed: boolean
  /** Changes each time a card comes up, even the same word coming straight back, so its term plays again. */
  appearance: string
  /** A new word being met, not tested: where it is in its batch. */
  meet?: { current: number; total: number } | undefined
  /** Off for a flipped listening card (#246): the learner just heard it, and the button stays. */
  playsOnAppear?: boolean
  /** The study session moves focus here when a new word comes up. */
  ref?: Ref<HTMLElement>
}

/**
 * The top of a study card: the word or phrase to recall, its part of speech,
 * and a button to hear it. It stays on screen above the answer once revealed.
 */
export function CardPrompt({
  card,
  mode,
  learningLanguage,
  answerLanguage,
  revealed,
  appearance,
  meet,
  playsOnAppear = true,
  ref,
}: CardPromptProps): JSX.Element {
  const { format, languageName } = useFormatters()
  // Hearing the word each time it comes up is how the sound sticks. The term is in the learning
  // language, so the sound gives nothing away; a card showing the answer side first (#247) waits for it.
  useEffect(
    () =>
      playsOnAppear ? pronounceUnasked(card.term, learningLanguage) : undefined,
    [card.term, learningLanguage, appearance, playsOnAppear]
  )
  const partOfSpeech = messages.partOfSpeech[card.partOfSpeech]
  const grammar =
    card.gender === undefined
      ? partOfSpeech
      : format(messages.grammarWithGender, {
          partOfSpeech,
          gender: messages.gender[card.gender],
        })

  return (
    <section
      ref={ref}
      // Focusable by script only, so the next word can take focus from the dock's button.
      tabIndex={-1}
      aria-labelledby="session-mode"
      className={cn(
        "flex flex-col rounded-xl border border-border bg-card p-6 outline-none sm:min-h-72 sm:gap-6 sm:p-8",
        // On phones the card tightens once revealed, so the answer sits right under the term.
        revealed ? "gap-2" : "min-h-72 gap-6"
      )}
    >
      <p
        id="session-mode"
        className="self-end text-sm font-semibold text-foreground"
      >
        {meet !== undefined
          ? format(messages.meet, meet)
          : mode === "learn"
            ? messages.learnPractice
            : messages.mode[mode]}
      </p>
      <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
        {revealed ? null : (
          <p
            id={promptIds.instruction}
            className="text-base text-muted-foreground"
          >
            {format(messages.instruction, {
              language: languageName(answerLanguage),
            })}
          </p>
        )}
        {/* `lang` so screen readers and speech pick the right voice for the term. */}
        <p
          id={promptIds.term}
          lang={learningLanguage}
          className="font-heading text-4xl font-bold tracking-tight text-balance break-words sm:text-6xl"
        >
          {card.term}
        </p>
        <p className="text-sm text-muted-foreground">{grammar}</p>
        {canPronounce ? (
          // Keyed so a new card starts with a fresh button, never a leftover spinner.
          <PronounceButton
            key={card.cardId}
            text={card.term}
            lang={learningLanguage}
          />
        ) : null}
      </div>
    </section>
  )
}

/** The spinner stays at least this long so it reads as feedback, not a flicker. */
const MIN_LOADING_MS = 1000

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms)
  })
}

type PronounceButtonProps = {
  text: string
  /** BCP 47 tag of `text`. */
  lang: string
  /** The listening card's (#246): the card's one big control. */
  large?: boolean
  /** Its accessible name, when not "Play pronunciation". */
  label?: string
  /** Called on each press that plays. */
  onPlay?: () => void
}

/**
 * Plays the term. The speaker icon turns into a spinner until the audio
 * starts, for at least {@link MIN_LOADING_MS}.
 */
export function PronounceButton({
  text,
  lang,
  large = false,
  label = messages.pronounce,
  onPlay,
}: PronounceButtonProps): JSX.Element {
  const [isStarting, setIsStarting] = useState(false)

  async function play(): Promise<void> {
    onPlay?.()
    setIsStarting(true)
    await Promise.all([pronounce(text, lang), wait(MIN_LOADING_MS)])
    setIsStarting(false)
  }

  return (
    <Button
      variant="secondary"
      size="icon-touch"
      className={cn("rounded-full", large && "size-24 shadow-sm sm:size-28")}
      aria-label={label}
      // Not `disabled`: that would drop keyboard focus mid-press. Repeat presses are ignored instead.
      aria-busy={isStarting}
      onClick={() => {
        if (!isStarting) {
          void play()
        }
      }}
    >
      {/* Keyed so each icon remounts and plays the quick fade-in when they swap. */}
      <span
        key={isStarting ? "loading" : "ready"}
        className="flex animate-in duration-200 zoom-in-75 fade-in motion-reduce:animate-none"
      >
        {isStarting ? (
          <Spinner className={large ? "size-10" : "size-5"} />
        ) : (
          <Volume2
            aria-hidden="true"
            className={large ? "size-10" : "size-5"}
          />
        )}
      </span>
    </Button>
  )
}
