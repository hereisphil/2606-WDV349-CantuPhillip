import { useEffect, useEffectEvent, useState, type JSX, type Ref } from "react"
import { Volume2 } from "lucide-react"
import type { Exercise } from "@workspace/core/study/exercise"
import { Button } from "@workspace/ui/components/button"
import { Spinner } from "@workspace/ui/components/spinner"
import { cn } from "@workspace/ui/lib/utils"
import { useFormatters } from "@/lib/formatters"
import { canPronounce, pronounce, pronounceUnasked } from "./pronunciation"
import { promptIds } from "./prompt-ids"
import type { StudyMode } from "@workspace/core/study/course-progress"
import type { MeaningImage, ProgressCard, StudyCard } from "./study-cards"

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
  // One question per exercise (#245): what the learner recalls, and in which language.
  termInstruction: "How do you say this in {language}?",
  listeningInstruction: "Listen. What does it mean?",
  pictureInstruction: "What's this in {language}?",
  // Shown when another word has the same meaning, like ser and estar for "to be" (#247).
  hint: "<label>Hint:</label> <sentence>{sentence}</sentence>",
  listen: "Play the word",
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
  /** `sameMeaning` adds a hint to a production card (#247). */
  card: StudyCard & Pick<ProgressCard, "sameMeaning">
  /** How the card is tested. Its front differs; once revealed every card shows the word. */
  exercise: Exercise
  mode: StudyMode
  /** BCP 47 tag of `card.term`. */
  learningLanguage: string
  /** BCP 47 tag the learner answers in. */
  answerLanguage: string
  /** Once the answer shows, or while a word is being met, the instruction to recall it goes away. */
  revealed: boolean
  /** Changes each time a card comes up, even the same word coming straight back, so its term plays again. */
  appearance: string
  /** This session's auto-play (#269), which starts from the learner's setting (#249). Off, a word plays only on a press. */
  autoPlay: boolean
  /** A new word being met, not tested: where it is in its batch. */
  meet?: { current: number; total: number } | undefined
  /** Called each time the word starts playing, on its own or by the button: a listening card's think time starts at the first (#246). */
  onPlay?: (() => void) | undefined
  /** The study session moves focus here when a new word comes up. */
  ref?: Ref<HTMLElement>
}

/** What the top of the card shows: the word, or one exercise's front. */
type Face = "term" | "meaning" | "listening" | "picture"

function faceOf(exercise: Exercise, revealed: boolean, meeting: boolean): Face {
  if (revealed || meeting) return "term"
  switch (exercise) {
    case "meaning-typed":
      return "term"
    case "term-typed":
      return "meaning"
    case "listening-flip":
      return "listening"
    case "picture-flip":
      return "picture"
  }
}

/**
 * The top of a study card: what to recall from, by exercise (#245). Once
 * revealed it shows the word, its part of speech and a button to hear it.
 */
export function CardPrompt({
  card,
  exercise,
  mode,
  learningLanguage,
  answerLanguage,
  revealed,
  appearance,
  autoPlay,
  meet,
  onPlay,
  ref,
}: CardPromptProps): JSX.Element {
  const { format, languageName, rich } = useFormatters()
  const face = faceOf(exercise, revealed, meet !== undefined)
  // Hearing the word each time it comes up is how the sound sticks. When the word is the
  // answer (a meaning or picture front), the sound would give it away, so it waits for the reveal.
  const playable = autoPlay && (face === "term" || face === "listening")
  const onPlayUnasked = useEffectEvent(() => onPlay?.())
  useEffect(
    () =>
      playable
        ? pronounceUnasked(card.term, learningLanguage, onPlayUnasked)
        : undefined,
    [card.term, learningLanguage, appearance, playable]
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
        {face === "term" ? (
          <>
            {revealed ? null : (
              <Instruction>
                {format(messages.instruction, {
                  language: languageName(answerLanguage),
                })}
              </Instruction>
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
          </>
        ) : face === "meaning" ? (
          <>
            <Instruction>
              {format(messages.termInstruction, {
                language: languageName(learningLanguage),
              })}
            </Instruction>
            <p
              id={promptIds.term}
              lang={answerLanguage}
              className="font-heading text-4xl font-bold tracking-tight text-balance break-words sm:text-6xl"
            >
              {card.answers[0]}
            </p>
            <p className="text-sm text-muted-foreground">{grammar}</p>
            {/* The example's translation tells ser from estar without giving the word away, which a
                blanked-out example can't: the verb is conjugated in it. */}
            {(card.sameMeaning?.length ?? 0) > 0 ? (
              <p className="max-w-prose text-base text-muted-foreground">
                {rich(
                  messages.hint,
                  {
                    label: (text) => (
                      <span className="font-semibold text-foreground">
                        {text}
                      </span>
                    ),
                    sentence: (text) => (
                      <span lang={answerLanguage}>{text}</span>
                    ),
                  },
                  { sentence: card.example.translation }
                )}
              </p>
            ) : null}
          </>
        ) : face === "listening" ? (
          <>
            <Instruction>{messages.listeningInstruction}</Instruction>
            <PronounceButton
              key={card.cardId}
              text={card.term}
              lang={learningLanguage}
              label={messages.listen}
              large
              onPlay={onPlay}
            />
          </>
        ) : (
          <>
            {card.meaningImage === undefined ? null : (
              <Picture picture={card.meaningImage} />
            )}
            <Instruction>
              {format(messages.pictureInstruction, {
                language: languageName(learningLanguage),
              })}
            </Instruction>
          </>
        )}
      </div>
    </section>
  )
}

/** The question above the prompt. The answer field reads it as its description. */
function Instruction({ children }: { children: string }): JSX.Element {
  return (
    <p id={promptIds.instruction} className="text-base text-muted-foreground">
      {children}
    </p>
  )
}

/** A picture of the meaning, alone: no caption, which would give the answer away. */
function Picture({ picture }: { picture: MeaningImage }): JSX.Element {
  return (
    <img
      src={picture.src}
      alt={picture.alt}
      className="size-40 object-contain sm:size-48"
    />
  )
}

/** The spinner stays at least this long so it reads as feedback, not a flicker. */
const MIN_LOADING_MS = 1000

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms)
  })
}

/**
 * Plays the term. The speaker icon turns into a spinner until the audio
 * starts, for at least {@link MIN_LOADING_MS}.
 */
function PronounceButton({
  text,
  lang,
  label = messages.pronounce,
  large = false,
  onPlay,
}: {
  text: string
  /** BCP 47 tag of `text`. */
  lang: string
  label?: string
  /** The listening card's front, where the sound is the whole prompt. */
  large?: boolean
  /** Called on each press that plays. */
  onPlay?: (() => void) | undefined
}): JSX.Element {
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
      className={cn("rounded-full", large && "size-24")}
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
