import {
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type JSX,
  type ReactNode,
} from "react"
import { flushSync } from "react-dom"
import { CircleCheck, RotateCcw, Volume2 } from "lucide-react"
import {
  previewOutcomeDue,
  type AnswerOutcome,
} from "@workspace/core/srs/outcome"
import { createProgress } from "@workspace/core/srs/progress"
import {
  startWordDemo,
  wordDemoReducer,
  type WordDemoEvent,
  type WordDemoState,
} from "@workspace/core/study/word-demo-reducer"
import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { MnemonicImage } from "@/components/mnemonic-image"
import { outcomeAnswers, outcomeDue } from "@/components/outcome-labels"
import { StoryPart } from "@/components/story-part"
import { useFormatters } from "@/lib/formatters"
import { canPronounce, pronounce } from "@/lib/pronunciation"
import { demoWord } from "./word-demo-data"

const messages = {
  title: "Try a Spanish word",
  step: "Step {step} of 3",
  play: "Play pronunciation",
  meaningQuestion: "Do you know what it means?",
  showAnswer: "Show answer",
  knewQuestion: "Did you know it?",
  result: "You'll see <term>{term}</term> again {time}.",
  why: "Your answer sets when each word comes back.",
  times: "When <term>{term}</term> comes back",
  tryAgain: "Try it again",
} as const

/** Worst to best, as the session's dock reads. */
const outcomes = [
  "missed",
  "tough",
  "got_it",
  "easy",
] as const satisfies readonly AnswerOutcome[]

const stepOf = { meet: 1, flipped: 2, picked: 3 } as const

/** Turns the card over with a View Transition where the browser has one, and still where motion is reduced. */
function withTransition(update: () => void): void {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  if (reduce || typeof document.startViewTransition !== "function") {
    update()
    return
  }
  document.startViewTransition(() => {
    flushSync(update)
  })
}

/**
 * The homepage's one-word demo (#292): meet gato, flip it, read its story, say how well you knew it, and see
 * when it would come back. No account and no API call: the due times come from the real scheduler, in the browser.
 */
export function WordDemo({ className }: { className?: string }): JSX.Element {
  const [state, dispatch] = useReducer(wordDemoReducer, startWordDemo)
  // The steps not on screen still lay out (to hold the card's height), so their due times need a moment too.
  const [mountedAt] = useState(() => new Date())
  const { format, relativeTime, rich } = useFormatters()
  const card = useRef<HTMLElement>(null)
  const acted = useRef(false)

  const flippedAt = state.status === "meet" ? mountedAt : state.flippedAt
  const dueTimes = useMemo((): Record<AnswerOutcome, string> => {
    const due = previewOutcomeDue(
      createProgress("demo-gato", flippedAt),
      flippedAt
    )
    const time = (outcome: AnswerOutcome): string =>
      relativeTime(new Date(due[outcome]), flippedAt)
    return {
      missed: time("missed"),
      tough: time("tough"),
      got_it: time("got_it"),
      easy: time("easy"),
    }
  }, [flippedAt, relativeTime])

  // Each step's first element takes focus after a click, so a keyboard or screen reader follows the card.
  useEffect(() => {
    if (!acted.current) return
    card.current
      ?.querySelector<HTMLElement>(`[data-step="${state.status}"] [data-focus]`)
      ?.focus({ preventScroll: true })
  }, [state.status])

  const send = (event: WordDemoEvent): void => {
    acted.current = true
    withTransition(() => {
      dispatch(event)
    })
  }

  const picked: AnswerOutcome =
    state.status === "picked" ? state.outcome : "got_it"
  const termTag = {
    term: (chunk: string): ReactNode => (
      <span lang={demoWord.learningLanguage} className="font-semibold">
        {chunk}
      </span>
    ),
  }

  return (
    <section
      ref={card}
      aria-labelledby="word-demo-title"
      className={cn(
        "@container flex flex-col rounded-2xl border bg-card p-5 text-foreground shadow-lg [view-transition-name:word-demo] sm:p-6",
        className
      )}
    >
      <div className="flex items-center justify-between gap-4">
        <h2 id="word-demo-title" className="text-sm font-semibold">
          {messages.title}
        </h2>
        <p className="flex gap-1.5">
          <span className="sr-only">
            {format(messages.step, { step: stepOf[state.status] })}
          </span>
          {[1, 2, 3].map((step) => (
            <span
              key={step}
              aria-hidden="true"
              className={cn(
                "h-1.5 w-7 rounded-full",
                step <= stepOf[state.status] ? "bg-primary" : "bg-secondary"
              )}
            />
          ))}
        </p>
      </div>

      {/* Every step lays out in one cell, so from 64 rem the card is as tall as its tallest step and a flip
          never moves the headline beside it. On a phone the card grows, below everything above it. */}
      <div className="grid grow">
        <Step step="meet" active={state.status === "meet"}>
          <div className="flex grow flex-col items-center justify-center gap-3 py-8 text-center">
            <p
              lang={demoWord.learningLanguage}
              className="font-heading text-6xl font-bold tracking-tight"
            >
              {demoWord.term}
            </p>
            <p className="text-base text-muted-foreground">
              {demoWord.grammar}
            </p>
            <PlayButton />
          </div>
          <p className="text-center text-base font-semibold">
            {messages.meaningQuestion}
          </p>
          <Button
            data-focus=""
            variant="outline"
            size="touch-xl"
            className="mt-3 w-full rounded-xl text-base font-semibold"
            onClick={() => {
              send({ type: "FLIP", now: new Date() })
            }}
          >
            <RotateCcw aria-hidden="true" />
            {messages.showAnswer}
          </Button>
        </Step>

        <Step step="flipped" active={state.status === "flipped"}>
          <WordHeading focusable />
          <div className="mt-5 grid items-center gap-4 @[22rem]:grid-cols-[10.5rem_minmax(0,1fr)]">
            <MnemonicImage
              image={demoWord.image}
              term={demoWord.term}
              learningLanguage={demoWord.learningLanguage}
              imageLanguage={demoWord.contentLocale}
            />
            <p
              lang={demoWord.contentLocale}
              className="text-lg leading-7 text-pretty wrap-break-word"
            >
              {demoWord.story.map((part, index) => (
                // Parts never reorder, so their position is a stable key.
                <StoryPart
                  key={index}
                  part={part}
                  learningLanguage={demoWord.learningLanguage}
                />
              ))}
            </p>
          </div>
          <div role="group" aria-labelledby="word-demo-knew" className="mt-6">
            <p id="word-demo-knew" className="text-base font-semibold">
              {messages.knewQuestion}
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {outcomes.map((outcome) => (
                <Button
                  key={outcome}
                  variant="outline"
                  size="touch-lg"
                  className="flex-col gap-0 rounded-xl px-3 font-semibold shadow-sm"
                  onClick={() => {
                    send({ type: "PICK", outcome })
                  }}
                >
                  <span>{outcomeAnswers[outcome]}</span>
                  <span className="text-sm font-semibold">
                    {format(outcomeDue, { time: dueTimes[outcome] })}
                  </span>
                </Button>
              ))}
            </div>
          </div>
        </Step>

        <Step step="picked" active={state.status === "picked"}>
          <WordHeading />
          <div className="mt-5">
            <p
              data-focus=""
              tabIndex={-1}
              className="flex items-start gap-2 text-xl font-semibold text-foreground-strong outline-none"
            >
              <CircleCheck
                aria-hidden="true"
                className="mt-0.5 size-6 shrink-0 text-success"
              />
              <span>
                {rich(messages.result, termTag, {
                  term: demoWord.term,
                  time: dueTimes[picked],
                })}
              </span>
            </p>
            <p className="mt-1 text-base text-muted-foreground">
              {messages.why}
            </p>
          </div>
          <p id="word-demo-times" className="sr-only">
            {rich(messages.times, termTag, { term: demoWord.term })}
          </p>
          <ul aria-labelledby="word-demo-times" className="mt-4 border-t">
            {outcomes.map((outcome) => (
              <li
                key={outcome}
                className={cn(
                  "flex justify-between gap-4 border-b py-2.5 text-base",
                  outcome === picked
                    ? "font-semibold text-foreground"
                    : "text-muted-foreground"
                )}
              >
                <span>{outcomeAnswers[outcome]}</span>
                <span>{format(outcomeDue, { time: dueTimes[outcome] })}</span>
              </li>
            ))}
          </ul>
          <div className="grow" />
          <Button
            variant="outline"
            size="touch-lg"
            className="mt-5 w-full rounded-xl font-semibold"
            onClick={() => {
              send({ type: "RESTART" })
            }}
          >
            <RotateCcw aria-hidden="true" />
            {messages.tryAgain}
          </Button>
        </Step>
      </div>
    </section>
  )
}

/** One step of the card. Off screen it still lays out from 64 rem, unseen and out of reach, to hold the height. */
function Step({
  step,
  active,
  children,
}: {
  step: WordDemoState["status"]
  active: boolean
  children: ReactNode
}): JSX.Element {
  return (
    <div
      data-step={step}
      inert={!active}
      className={cn(
        "col-start-1 row-start-1 flex flex-col pt-5",
        !active && "invisible max-lg:hidden"
      )}
    >
      {children}
    </div>
  )
}

/** The word, its sound and its meaning, once the card is turned over. */
function WordHeading({
  focusable = false,
}: {
  /** Takes focus after the flip, so a screen reader reads the meaning next. */
  focusable?: boolean
}): JSX.Element {
  return (
    <div
      data-focus={focusable ? "" : undefined}
      tabIndex={focusable ? -1 : undefined}
      className="outline-none"
    >
      <div className="flex flex-wrap items-center gap-3">
        <p
          lang={demoWord.learningLanguage}
          className="font-heading text-4xl font-bold tracking-tight"
        >
          {demoWord.term}
        </p>
        <PlayButton />
      </div>
      <p className="mt-1 flex flex-wrap items-baseline gap-x-3">
        <span
          lang={demoWord.answerLanguage}
          className="font-heading text-3xl font-bold tracking-tight text-primary"
        >
          {demoWord.meaning}
        </span>
        <span className="text-base text-muted-foreground">
          {demoWord.grammar}
        </span>
      </p>
    </div>
  )
}

/** The browser's own voice, as the study card uses until recorded audio (#112). Hidden where there is none. */
function PlayButton(): JSX.Element | null {
  if (!canPronounce) return null
  return (
    <Button
      variant="secondary"
      size="icon-touch"
      className="rounded-full"
      aria-label={messages.play}
      onClick={() => {
        void pronounce(demoWord.term, demoWord.learningLanguage)
      }}
    >
      <Volume2 aria-hidden="true" className="size-5" />
    </Button>
  )
}
