import {
  useCallback,
  useEffect,
  useReducer,
  useRef,
  useState,
  type JSX,
} from "react"
import { flushSync } from "react-dom"
import {
  Link,
  createFileRoute,
  notFound,
  useRouter,
  type ErrorComponentProps,
} from "@tanstack/react-router"
import { canMarkKnown, type AnswerOutcome } from "@workspace/core/srs/outcome"
import { seededRandom } from "@workspace/core/random/seeded-random"
import {
  EXTRA_NEW_CARDS,
  type StudyMode,
} from "@workspace/core/study/course-progress"
import { exerciseAnswers, exerciseKind } from "@workspace/core/study/exercise"
import {
  sessionCounts,
  sessionReducer,
  startLearnSession,
  startSession,
  type SessionEvent,
  type SessionState,
} from "@workspace/core/study/session-reducer"
import { DEFAULT_LEARNER_SETTINGS } from "@workspace/schemas/api/settings"
import type { Course } from "@workspace/schemas/content/course"
import { Button, buttonVariants } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { Heading } from "@workspace/ui/components/heading"
import { Text } from "@workspace/ui/components/text"
import { ApiError } from "@/lib/api"
import { track } from "@/lib/analytics"
import { sessionQuery, settingsQuery, studySessionQuery } from "@/lib/queries"
import { AnswerBreakdown } from "./-components/AnswerBreakdown"
import { CardPrompt } from "./-components/CardPrompt"
import { FlipButton } from "./-components/FlipButton"
import { MeetDock } from "./-components/MeetDock"
import { MnemonicFrame } from "./-components/MnemonicFrame"
import { OutcomeDock } from "./-components/OutcomeDock"
import { AnswerVerdict } from "./-components/AnswerVerdict"
import { PromptActions } from "./-components/PromptActions"
import { canPronounce } from "./-components/pronunciation"
import { SessionHeader } from "./-components/SessionHeader"
import { SessionSummary } from "./-components/SessionSummary"
import { useActiveTime } from "./-components/use-active-time"
import {
  withExercises,
  withNewProgress,
  type ProgressCard,
  type SessionStudyCard,
} from "./-components/study-cards"
import {
  isStudyPreviewName,
  studyPreviews,
  type SessionView,
  type StudyPreview,
  type StudyPreviewName,
} from "./-components/study-previews"
import { StudyPreviewSwitcher } from "./-components/StudyPreviewSwitcher"
import { useSaveReviews } from "./-components/use-save-reviews"
import { hasVoiceFor, voicesReady } from "./-components/voices"

type StudySearch = {
  mode: StudyMode
  /** New cards to add past today's limit. Only meaningful with `mode: "learn"`. */
  extra?: number | undefined
  /** Development-only seeded session state. */
  preview?: StudyPreviewName | undefined
}

const messages = {
  empty: {
    heading: "Nothing to study here right now",
    body: "This course has no words waiting for this kind of session. Pick another from your dashboard.",
  },
  notFound: {
    heading: "We couldn't find that course",
    body: "It may have been removed, or the link is out of date.",
  },
  back: "Back to dashboard",
  loadError: {
    heading: "We couldn't load this session",
    body: "Check your connection, then try again.",
  },
  saveFailed: "Some answers didn't save yet.",
  retry: "Try again",
} as const

function parseMode(value: unknown): StudyMode {
  return value === "learn" || value === "practice" ? value : "review"
}

function parseExtra(value: unknown): number | undefined {
  return typeof value === "number" && Number.isInteger(value) && value > 0
    ? value
    : undefined
}

export const Route = createFileRoute("/_session/study/$courseId")({
  // Every key is always set, even to undefined, because the router merges raw params into this result.
  // DEV / VITE_A11Y_AUDIT keep preview snapshots out of production deploy bundles.
  validateSearch: (search: Record<string, unknown>): StudySearch => {
    const mode = parseMode(search.mode)
    return {
      mode,
      extra: mode === "learn" ? parseExtra(search.extra) : undefined,
      preview:
        (import.meta.env.DEV || import.meta.env.VITE_A11Y_AUDIT === "1") &&
        isStudyPreviewName(search.preview)
          ? search.preview
          : undefined,
    }
  },
  loaderDeps: ({ search }) => ({
    mode: search.mode,
    extra: search.extra,
    preview: search.preview,
  }),
  // A session is what was waiting when it started. Never show an old one
  // again: its words may have been studied since.
  staleTime: 0,
  gcTime: 0,
  loader: async ({ context, params, deps: { preview, ...deps } }) => {
    // Listening cards need the browser's voices before the session picks exercises (#246).
    const voices = voicesReady()
    // Signed out, a dev preview studies a fixture course instead of the API.
    if (
      (import.meta.env.DEV || import.meta.env.VITE_A11Y_AUDIT === "1") &&
      preview !== undefined
    ) {
      const viewer = await context.queryClient.ensureQueryData(sessionQuery)
      if (viewer === null) {
        const { spanishLearnSession } =
          await import("./-components/study-fixture")
        const session = spanishLearnSession()
        const { autoPlay } = DEFAULT_LEARNER_SETTINGS
        return deps.mode === "learn"
          ? { ...session, autoPlay }
          : { ...session, mode: deps.mode, cards: [], autoPlay }
      }
    }
    try {
      const [session, autoPlay] = await Promise.all([
        context.queryClient.fetchQuery(
          studySessionQuery({ courseId: params.courseId, ...deps })
        ),
        // Read before the first card shows, so a learner who turned it off never hears it (#249).
        context.queryClient.ensureQueryData(settingsQuery).then(
          (settings) => settings.autoPlay,
          () => DEFAULT_LEARNER_SETTINGS.autoPlay
        ),
        voices,
      ])
      return { ...session, autoPlay }
    } catch (error) {
      if (error instanceof ApiError && error.code === "NOT_FOUND") {
        throw notFound()
      }
      throw error
    }
  },
  component: StudySession,
  notFoundComponent: CourseNotFound,
  errorComponent: SessionLoadError,
})

function StudySession(): JSX.Element {
  const { course, cards, newLeft, autoPlay } = Route.useLoaderData()
  const { mode, extra, preview } = Route.useSearch()

  if (previewOf(preview)?.loadFailed === true && preview !== undefined) {
    return (
      <>
        <div className="flex justify-center px-4 pt-6 sm:px-6">
          <div className="w-full max-w-xl">
            <StudyPreviewSwitcher
              courseId={course.courseId}
              current={preview}
            />
          </div>
        </div>
        <SessionLoadError error={new Error("preview")} reset={() => {}} />
      </>
    )
  }

  return (
    // Keyed so switching course, session kind, preview or words starts a fresh session instead of keeping
    // the old reducer state. "Learn 5 more" twice opens the same address with the next words (#258).
    <SessionWorkspace
      key={`${course.courseId}:${mode}:${String(extra)}:${preview ?? ""}:${cards.map(({ cardId }) => cardId).join(",")}`}
      course={course}
      cards={cards}
      newLeft={newLeft}
      mode={mode}
      preview={preview}
      autoPlay={autoPlay}
    />
  )
}

type SessionWorkspaceProps = {
  course: Course
  /** The session's cards from the API, in order, each with its progress. */
  cards: readonly ProgressCard[]
  /** Never-studied words the session leaves out. Only `learn` has any. */
  newLeft: number
  mode: StudyMode
  preview: StudyPreviewName | undefined
  /** The learner's auto-play setting (#249): where this session's toggle starts. */
  autoPlay: boolean
}

function previewOf(
  name: StudyPreviewName | undefined
): StudyPreview | undefined {
  return (import.meta.env.DEV || import.meta.env.VITE_A11Y_AUDIT === "1") &&
    name !== undefined
    ? studyPreviews[name]
    : undefined
}

/** Fisher–Yates keeps the order when every pick is the last item. */
const keepOrder = (): number => 1 - Number.EPSILON

/** The API's cards with their saved progress. A learn session meets its new words before it tests them (#241). */
// A preview may swap in fixture cards (as new) and replay events. Only `learn` previews meet, in a fixed order.
function initialSession({
  cards,
  mode,
  preview,
  courseLanguage,
}: Pick<SessionWorkspaceProps, "cards" | "mode" | "preview"> & {
  /** BCP 47 tag of the course's terms: a listening card needs a voice for it. */
  courseLanguage: string
}): SessionState<SessionStudyCard> {
  const seeded = previewOf(preview)
  const learningLanguage = seeded?.languages?.learning ?? courseLanguage
  const previewCards = seeded?.cards?.(cards)
  const picked = withExercises(
    previewCards === undefined
      ? cards
      : withNewProgress(previewCards, new Date()),
    {
      random: seeded === undefined ? Math.random : seededRandom("preview"),
      audio: hasVoiceFor(learningLanguage),
    }
  )
  const forced = seeded?.exercises
  const start =
    forced === undefined
      ? picked
      : picked.map((card, i) => ({
          ...card,
          exercise: forced[i % forced.length] ?? card.exercise,
        }))
  const learn =
    seeded?.learn === true || (mode === "learn" && seeded?.cards === undefined)
  const first = learn
    ? startLearnSession(start, {
        random: seeded === undefined ? Math.random : keepOrder,
      })
    : startSession(start)
  const events = seeded?.events?.(start) ?? []
  return events.reduce(sessionReducer<SessionStudyCard>, first)
}

const previewSaveFailed = {
  failed: true,
  saved: false,
  retry: () => {},
}

function SessionWorkspace({
  course,
  cards,
  newLeft,
  mode,
  preview,
  autoPlay,
}: SessionWorkspaceProps): JSX.Element {
  const [session, dispatch] = useReducer(
    sessionReducer<SessionStudyCard>,
    { cards, mode, preview, courseLanguage: course.learningLanguage },
    initialSession
  )
  // Muting here lasts this session only and never saves (#269). The next one starts from the setting.
  const [autoPlayOn, setAutoPlayOn] = useState(autoPlay)
  const seeded = previewOf(preview)
  // A preview's reviews are made up, so they are never saved.
  const realSaving = useSaveReviews(session.reviews, {
    enabled: seeded === undefined,
  })
  // A preview can show the notice for answers that didn't save. Its retry does nothing.
  const saving = seeded?.saveFailed === true ? previewSaveFailed : realSaving
  const learningLanguage =
    seeded?.languages?.learning ?? course.learningLanguage
  const answerLanguage = seeded?.languages?.answer ?? course.answerLanguage
  // A learn session that leaves words out has used up today's: the summary offers a few more (#258).
  const wordsLeft = seeded?.newLeft ?? newLeft
  const learnMore =
    mode === "learn" && wordsLeft > 0 && !saving.failed
      ? {
          courseId: course.courseId,
          count: Math.min(EXTRA_NEW_CARDS, wordsLeft),
          ready: saving.saved,
        }
      : null

  const onReveal = (elapsedMs: number | null): void => {
    dispatch({ type: "REVEAL", elapsedMs })
  }
  // Time on screen this visit. Hidden-tab time is left out.
  const activeMs = useActiveTime()

  // Meeting and practicing the same word are two appearances, as is a missed word coming back.
  const appearance =
    session.status === "complete"
      ? "complete"
      : `${session.status === "meet" ? "meet" : "test"}:${String(session.reviews.length)}:${String(session.upcoming.length)}`
  // When this appearance's word first played. A listening card's think time starts there, not when it showed (#246).
  const firstPlay = useRef<{ appearance: string; atMs: number } | null>(null)
  const onPlay = (): void => {
    if (firstPlay.current?.appearance === appearance) return
    firstPlay.current = { appearance, atMs: activeMs() ?? 0 }
  }
  // `elapsedMs` runs from when the card showed: what a listening card falls back to if its word never played.
  const onFlip = (elapsedMs: number | null): void => {
    const played =
      session.status === "prompt" &&
      session.queue[0].exercise === "listening-flip" &&
      firstPlay.current?.appearance === appearance
        ? firstPlay.current.atMs
        : null
    const now = activeMs()
    dispatch({
      type: "FLIP",
      elapsedMs: played === null || now === null ? elapsedMs : now - played,
    })
  }
  // Active time when this round began, like a stopwatch lap, so a summary
  // after "Study these words again" counts that round only.
  const roundStartMs = useRef(0)
  const roundMs = useCallback((): number | null => {
    const now = activeMs()
    return now === null ? null : now - roundStartMs.current
  }, [activeMs])

  // The prompt card on screen, so focus can move to the next word.
  const promptRef = useRef<HTMLElement>(null)
  // Starting over hands focus to the first word, as moving on does.
  const onRestart = useCallback(() => {
    roundStartMs.current = activeMs() ?? 0
    flushSync(() => {
      dispatch({ type: "RESTART" })
    })
    focusPrompt(promptRef.current)
  }, [activeMs])
  // Settles the word on screen and hands focus to the next one.
  const settle = (event: SessionEvent): void => {
    // flushSync renders the next card now so focus can move to it. Otherwise focus
    // is lost with the pressed button and keyboard users restart from the page top.
    flushSync(() => {
      dispatch(event)
    })
    focusPrompt(promptRef.current)
  }
  const onResolve = (outcome: AnswerOutcome): void => {
    settle({ type: "RESOLVE", outcome, now: new Date() })
  }
  const onKnow = (elapsedMs: number | null): void => {
    settle({ type: "KNOW", elapsedMs, now: new Date() })
  }
  // Meeting a word saves nothing (#241): the next word, or the practice, comes up.
  const onNext = (): void => {
    settle({ type: "NEXT" })
  }

  // Derive, don't store (docs/state-management.md).
  const counts = sessionCounts(session)
  const derived: SessionView = {
    title: course.title,
    total: counts.total,
    completed: counts.settled,
  }
  const { title, total, completed } = seeded?.view?.(derived) ?? derived
  const current = session.status === "complete" ? null : session.queue[0]
  // A production card (#247) is answered in the learning language.
  const typedLanguage =
    current?.exercise === "term-typed" ? learningLanguage : answerLanguage

  const startedRef = useRef(false)
  const completedRef = useRef(false)
  useEffect(() => {
    if (startedRef.current || total === 0) return
    startedRef.current = true
    track({
      name: "session_started",
      properties: { course_id: course.courseId },
    })
  }, [course.courseId, total])
  useEffect(() => {
    if (session.status !== "complete") {
      completedRef.current = false
      return
    }
    if (completedRef.current) return
    completedRef.current = true
    track({
      name: "session_completed",
      properties: {
        course_id: course.courseId,
        cards_reviewed: session.reviews.length,
      },
    })
  }, [course.courseId, session])

  return (
    <>
      <SessionHeader
        title={title}
        total={total}
        completed={completed}
        feedbackAbout={{
          courseId: course.courseId,
          cardId:
            session.status === "complete" ? null : session.queue[0].cardId,
        }}
        autoPlay={
          canPronounce && total > 0
            ? {
                on: autoPlayOn,
                onToggle: () => {
                  setAutoPlayOn((on) => !on)
                },
              }
            : undefined
        }
      />
      <main className="flex flex-1 justify-center px-4 py-10 sm:px-6 sm:py-16">
        <div className="flex w-full max-w-xl flex-col gap-6">
          {(import.meta.env.DEV || import.meta.env.VITE_A11Y_AUDIT === "1") &&
          preview !== undefined ? (
            <StudyPreviewSwitcher
              courseId={course.courseId}
              current={preview}
            />
          ) : null}
          {saving.failed ? <SaveFailedNotice onRetry={saving.retry} /> : null}
          {total === 0 ? (
            <EmptyState
              heading={messages.empty.heading}
              body={messages.empty.body}
            />
          ) : session.status === "complete" ? (
            <SessionSummary
              finished={session.finished}
              reviews={session.reviews}
              activeMs={roundMs}
              learningLanguage={learningLanguage}
              onRestart={onRestart}
              learnMore={learnMore}
            />
          ) : (
            <>
              <CardPrompt
                ref={promptRef}
                card={session.queue[0]}
                exercise={session.queue[0].exercise}
                mode={mode}
                learningLanguage={learningLanguage}
                answerLanguage={answerLanguage}
                revealed={session.status !== "prompt"}
                appearance={appearance}
                autoPlay={autoPlayOn}
                onPlay={onPlay}
                meet={
                  session.status === "meet"
                    ? {
                        current: session.batchSize - session.queue.length + 1,
                        total: session.batchSize,
                      }
                    : undefined
                }
              />
              {session.status === "meet" ? (
                <AnswerBreakdown
                  card={session.queue[0]}
                  learningLanguage={learningLanguage}
                  answerLanguage={answerLanguage}
                  meeting
                >
                  <MnemonicFrame
                    // Keyed so each word opens on its own first mnemonic.
                    key={session.queue[0].cardId}
                    card={session.queue[0]}
                    learningLanguage={learningLanguage}
                    answerLanguage={answerLanguage}
                    remembersChoice
                  />
                </AnswerBreakdown>
              ) : session.status === "answered" ? (
                <>
                  <AnswerBreakdown
                    card={session.queue[0]}
                    learningLanguage={learningLanguage}
                    answerLanguage={answerLanguage}
                    verdict={
                      session.evaluation !== null && session.answer !== null ? (
                        <AnswerVerdict
                          evaluation={session.evaluation}
                          answer={session.answer}
                          answerLanguage={typedLanguage}
                        />
                      ) : null
                    }
                  >
                    <MnemonicFrame
                      card={session.queue[0]}
                      learningLanguage={learningLanguage}
                      answerLanguage={answerLanguage}
                    />
                  </AnswerBreakdown>
                </>
              ) : exerciseKind(session.queue[0].exercise) === "flip" ? (
                <FlipButton key={session.queue[0].cardId} onFlip={onFlip} />
              ) : (
                <PromptActions
                  key={session.queue[0].cardId}
                  answerLanguage={typedLanguage}
                  onSubmit={(answer, elapsedMs) => {
                    dispatch({ type: "SUBMIT", answer, elapsedMs })
                  }}
                  onReveal={onReveal}
                />
              )}
            </>
          )}
        </div>
      </main>
      {/* Outside <main> so it can span the bottom of the screen, as the header spans the top. */}
      {total > 0 && session.status === "meet" ? (
        <MeetDock
          key={session.queue[0].cardId}
          onNext={onNext}
          onKnow={canMarkKnown(session.queue[0].progress) ? onKnow : undefined}
        />
      ) : null}
      {total > 0 && session.status === "answered" ? (
        <OutcomeDock
          // Keyed so a requeued word that comes straight back gets a fresh dock.
          key={session.reviews.length}
          attempt={
            exerciseKind(session.queue[0].exercise) === "flip"
              ? {
                  kind: "flip",
                  answer: exerciseAnswers(session.queue[0])[0] ?? "",
                }
              : { kind: "typed", evaluation: session.evaluation }
          }
          elapsedMs={session.elapsedMs}
          progress={session.queue[0].progress}
          onResolve={onResolve}
        />
      ) : null}
    </>
  )
}

/**
 * Brings the next card's term into view. A typing card's answer field took
 * focus as it mounted (`AnswerForm`); any other card's prompt takes it here.
 */
function focusPrompt(prompt: HTMLElement | null): void {
  if (prompt === null) return
  if (!(document.activeElement instanceof HTMLInputElement)) {
    prompt.focus({ preventScroll: true })
  }
  prompt.scrollIntoView({ block: "start" })
}

function EmptyState({
  heading,
  body,
}: {
  heading: string
  body: string
}): JSX.Element {
  return (
    <div className="flex flex-col items-center gap-4 rounded-xl border border-border bg-card p-8 text-center">
      <Heading level={2} size="3">
        {heading}
      </Heading>
      <Text variant="muted">{body}</Text>
      <Link to="/dashboard" className={cn(buttonVariants({ size: "touch" }))}>
        {messages.back}
      </Link>
    </div>
  )
}

/** Reviews that could not be saved after retrying. They are kept and sent again. */
function SaveFailedNotice({ onRetry }: { onRetry: () => void }): JSX.Element {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4"
    >
      <Text>{messages.saveFailed}</Text>
      <Button size="touch" variant="outline" onClick={onRetry}>
        {messages.retry}
      </Button>
    </div>
  )
}

function SessionLoadError({ reset }: ErrorComponentProps): JSX.Element {
  const router = useRouter()
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16 sm:px-6">
      <div
        role="alert"
        className="flex w-full max-w-xl flex-col items-center gap-4 rounded-xl border border-border bg-card p-8 text-center"
      >
        <Heading level={1} size="3">
          {messages.loadError.heading}
        </Heading>
        <Text variant="muted">{messages.loadError.body}</Text>
        <div className="flex flex-wrap justify-center gap-3">
          <Button
            size="touch"
            onClick={() => {
              reset()
              void router.invalidate()
            }}
          >
            {messages.retry}
          </Button>
          <Link
            to="/dashboard"
            className={cn(
              buttonVariants({ size: "touch", variant: "outline" })
            )}
          >
            {messages.back}
          </Link>
        </div>
      </div>
    </main>
  )
}

function CourseNotFound(): JSX.Element {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16 sm:px-6">
      <div className="w-full max-w-xl">
        <EmptyState
          heading={messages.notFound.heading}
          body={messages.notFound.body}
        />
      </div>
    </main>
  )
}
