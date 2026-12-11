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
import { canMarkKnown, type Grading } from "@workspace/core/srs/outcome"
import {
  extraNewCards,
  type StudyMode,
} from "@workspace/core/study/course-progress"
import {
  exerciseAnswers,
  exerciseAsks,
  exerciseKind,
} from "@workspace/core/study/exercise"
import {
  sessionCounts,
  sessionReducer,
  type SessionEvent,
  type SessionReview,
  type SessionState,
} from "@workspace/core/study/session-reducer"
import { DEFAULT_LEARNER_SETTINGS } from "@workspace/schemas/api/settings"
import {
  MAX_EXTRA_NEW_CARDS,
  studyModeSchema,
} from "@workspace/schemas/api/study"
import { Button, buttonVariants } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { Heading } from "@workspace/ui/components/heading"
import { Text } from "@workspace/ui/components/text"
import { ApiError } from "@/lib/api"
import { isPreviewName } from "@/lib/preview-name"
import { track } from "@/lib/analytics"
import { sessionQuery, settingsQuery, studySessionQuery } from "@/lib/queries"
import { AnswerBreakdown } from "./-components/AnswerBreakdown"
import { AnswerForm } from "./-components/AnswerForm"
import { AnswerVerdict } from "./-components/AnswerVerdict"
import { CardPrompt, type CardPhase } from "./-components/CardPrompt"
import { LimitReached } from "./-components/LimitReached"
import { FlipButton } from "./-components/FlipButton"
import { MeetDock } from "./-components/MeetDock"
import { MnemonicFrame } from "./-components/MnemonicFrame"
import { OutcomeDock } from "./-components/OutcomeDock"
import { canPronounce } from "./-components/pronunciation"
import { RevealButton } from "./-components/RevealButton"
import { SessionHeader } from "./-components/SessionHeader"
import {
  gradingOf,
  loadedInputs,
  type LoadedSession,
  type SessionGrading,
  type SessionInputs,
} from "./-components/session-inputs"
import { SessionSummary } from "./-components/SessionSummary"
import { useFocusMode, type FocusMode } from "./-components/use-focus-mode"
import type { SessionStudyCard } from "./-components/study-cards"
import {
  PREVIEW_LIMIT_OPENS_AT,
  previewInputs,
  previewLoadFails,
  studyPreviewNames,
  type StudyPreviewName,
} from "./-components/study-previews"
import { StudyPreviewSwitcher } from "./-components/StudyPreviewSwitcher"
import { useActiveTime } from "./-components/use-active-time"
import { useSaveReviews } from "./-components/use-save-reviews"
import { useSlideOnReveal } from "./-components/use-slide-on-reveal"
import { useThinkTime } from "./-components/use-think-time"
import { voicesReady } from "./-components/voices"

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
  const mode = studyModeSchema.safeParse(value)
  return mode.success ? mode.data : "review"
}

function parseExtra(value: unknown): number | undefined {
  return typeof value === "number" &&
    Number.isInteger(value) &&
    value > 0 &&
    value <= MAX_EXTRA_NEW_CARDS
    ? value
    : undefined
}

export const Route = createFileRoute("/_session/study/$courseId")({
  // Every key is always set, even to undefined, because the router merges raw params into this result.
  validateSearch: (search: Record<string, unknown>): StudySearch => {
    const mode = parseMode(search.mode)
    return {
      mode,
      extra: mode === "learn" ? parseExtra(search.extra) : undefined,
      preview:
        import.meta.env.PREVIEWS &&
        isPreviewName(studyPreviewNames, search.preview)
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
    if (import.meta.env.PREVIEWS && preview !== undefined) {
      const viewer = await context.queryClient.ensureQueryData(sessionQuery)
      if (viewer === null) {
        const { spanishLearnSession } =
          await import("./-components/study-fixture")
        const session = spanishLearnSession()
        const { autoPlay } = DEFAULT_LEARNER_SETTINGS
        const grading = gradingOf(DEFAULT_LEARNER_SETTINGS)
        return deps.mode === "learn"
          ? { ...session, autoPlay, grading }
          : { ...session, mode: deps.mode, cards: [], autoPlay, grading }
      }
    }
    try {
      const [session, settings] = await Promise.all([
        context.queryClient.fetchQuery(
          studySessionQuery({ courseId: params.courseId, ...deps })
        ),
        // Read before the first card shows, so a learner who turned auto-play off never hears it (#249),
        // and the first answer is graded their way (#133).
        context.queryClient
          .ensureQueryData(settingsQuery)
          .catch(() => DEFAULT_LEARNER_SETTINGS),
        voices,
      ])
      return {
        ...session,
        autoPlay: settings.autoPlay,
        grading: gradingOf(settings),
      }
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
  const { course, cards, newLeft, autoPlay, grading } = Route.useLoaderData()
  const { mode, extra, preview } = Route.useSearch()

  if (
    import.meta.env.PREVIEWS &&
    preview !== undefined &&
    previewLoadFails(preview)
  ) {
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
      grading={grading}
    />
  )
}

type SessionWorkspaceProps = LoadedSession & {
  preview: StudyPreviewName | undefined
  /** The learner's auto-play setting (#249): where this session's sound starts. */
  autoPlay: boolean
  /** The learner's grading settings (#133), fixed for the session. */
  grading: SessionGrading
}

/** Where a session's inputs come from: the loader's data, or a dev preview's. Past it, the session reads them alike. */
function sessionInputs(
  loaded: LoadedSession,
  preview: StudyPreviewName | undefined,
  grading: SessionGrading
): SessionInputs {
  return import.meta.env.PREVIEWS && preview !== undefined
    ? previewInputs(preview, loaded, grading)
    : loadedInputs(loaded, grading)
}

type Shown = {
  session: SessionState<SessionStudyCard>
  /** Counts each time a card comes up. Meeting and practicing a word are two showings, as is a missed word coming back. */
  showing: number
}

function shownReducer(state: Shown, event: SessionEvent): Shown {
  const session = sessionReducer(state.session, event)
  if (session === state.session) return state
  // "answered" is the card on screen turned over. Every other move brings one up, a restart included.
  const turnedOver = session.status === "answered"
  return { session, showing: state.showing + (turnedOver ? 0 : 1) }
}

/** `CardPrompt`'s phase: the session's status and, for a word being met, its place in the batch ("New word 2 of 5"). */
function phaseOf(
  session: Exclude<SessionState<SessionStudyCard>, { status: "complete" }>
): CardPhase {
  return session.status === "meet"
    ? {
        status: "meet",
        current: session.batchSize - session.queue.length + 1,
        total: session.batchSize,
      }
    : { status: session.status }
}

/** What a session that sends no reviews has to save. */
const NO_REVIEWS: readonly SessionReview[] = []

function SessionWorkspace({
  preview,
  autoPlay,
  grading,
  ...loaded
}: SessionWorkspaceProps): JSX.Element {
  const { course, mode } = loaded
  const inputs = sessionInputs(loaded, preview, grading)
  // What the reducer schedules and checks with. The names are only the dock's.
  const scheduling: Grading = {
    mode: inputs.grading.mode,
    desiredRetention: inputs.grading.desiredRetention,
  }
  const { learningLanguage, answerLanguage } = inputs
  const [{ session, showing }, dispatch] = useReducer(
    shownReducer,
    inputs.start,
    (start): Shown => ({ session: start(), showing: 0 })
  )
  // Muting here lasts this session only and never saves (#269). The next one starts from the setting.
  const [soundOn, setSoundOn] = useState(autoPlay)
  const sent = useSaveReviews(
    inputs.reviews === "sent" ? session.reviews : NO_REVIEWS
  )
  // The notice for answers that didn't save, or the daily limit, on demand.
  // Their retry and resume do nothing.
  const saving =
    inputs.reviews === "failed"
      ? { ...sent, failed: true, saved: false, retry: () => {} }
      : import.meta.env.PREVIEWS && inputs.reviews === "limit-reached"
        ? {
            ...sent,
            saved: false,
            limitReached: { opensAt: PREVIEW_LIMIT_OPENS_AT, open: false },
            unsaved: Math.min(1, session.reviews.length),
          }
        : import.meta.env.PREVIEWS && inputs.reviews === "limit-open"
          ? {
              ...sent,
              limitReached: { opensAt: PREVIEW_LIMIT_OPENS_AT, open: true },
            }
          : sent
  // The day's reviews are used up (#231): the session ends here, whatever was left.
  const { limitReached } = saving
  // A learn session that leaves words out has used up today's: the summary offers a few more (#258).
  const learnMore =
    mode === "learn" && inputs.newLeft > 0 && !saving.failed
      ? {
          courseId: course.courseId,
          count: extraNewCards(inputs.newLeft),
          ready: saving.saved,
        }
      : null

  const activeMs = useActiveTime()
  const think = useThinkTime(activeMs, showing)
  // Active time when this round began, like a stopwatch lap, so a summary
  // after "Study these words again" counts that round only.
  const roundStartMs = useRef(0)
  const roundMs = useCallback((): number | null => {
    const now = activeMs()
    return now === null ? null : now - roundStartMs.current
  }, [activeMs])

  // The prompt card on screen, so focus can move to the next word.
  const promptRef = useRef<HTMLElement>(null)
  // On a wide screen the revealed card moves from one centered column to the start of two (#291).
  const beforeReveal = useSlideOnReveal(
    promptRef,
    session.status === "answered"
  )
  const moveOn = (event: SessionEvent): void => {
    // flushSync renders the next card now so focus can move to it. Otherwise focus
    // is lost with the pressed button and keyboard users restart from the page top.
    flushSync(() => {
      dispatch(event)
    })
    focusPrompt(promptRef.current)
  }
  const onRestart = (): void => {
    roundStartMs.current = activeMs() ?? 0
    moveOn({ type: "RESTART" })
  }

  // Derive, don't store (docs/state-management.md).
  const counts = sessionCounts(session)
  const { title, total, completed } = inputs.view({
    title: course.title,
    total: counts.total,
    completed: counts.settled,
  })
  const sound = {
    available: canPronounce && total > 0,
    on: soundOn,
    toggle: (): void => {
      setSoundOn((on) => !on)
    },
  }
  const browserFocus = useFocusMode()
  // A preview shows focus mode's header; its button does nothing, like a preview's retry.
  const focus: FocusMode =
    import.meta.env.PREVIEWS && inputs.focus === "shown"
      ? { available: true, on: true, toggle: () => {} }
      : {
          ...browserFocus,
          // Nothing to study, nothing to focus on. Once on, the way out stays.
          available: browserFocus.available && (total > 0 || browserFocus.on),
        }
  // A card that asks for the word (#247) is answered in the learning language.
  const typedLanguage =
    session.status !== "complete" &&
    exerciseAsks(session.queue[0].exercise) === "term"
      ? learningLanguage
      : answerLanguage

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

  // A word being met, or a card turned over, shows its mnemonic beside it on a wide screen. A prompt never does: it would give the answer away.
  const sideBySide =
    total > 0 &&
    limitReached === null &&
    (session.status === "meet" || session.status === "answered")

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
        sound={sound}
        focus={focus}
      />
      {/* A container, so the session widens with the room it has, focus mode's full screen included (#290). */}
      <main className="@container flex flex-1 justify-center px-4 py-10 sm:px-6 sm:py-16 lg:py-8">
        <div
          className={cn(
            "flex w-full max-w-xl flex-col gap-6 @5xl:my-auto",
            sideBySide && "@5xl:max-w-6xl"
          )}
        >
          {import.meta.env.PREVIEWS && preview !== undefined ? (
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
          ) : limitReached !== null ? (
            <LimitReached
              limit={limitReached}
              answered={session.reviews.length}
              unsaved={saving.unsaved}
              finished={session.status === "complete"}
              onResume={saving.resume}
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
            // Two columns from 64rem: the word, its meaning and example, then the mnemonic. DOM order is reading order.
            <div
              className={cn(
                "flex flex-col gap-4",
                sideBySide &&
                  "@5xl:grid @5xl:grid-cols-2 @5xl:items-stretch @5xl:gap-6"
              )}
            >
              <div className="flex min-w-0 flex-col gap-6 @5xl:gap-4">
                <CardPrompt
                  ref={promptRef}
                  // Beside its answer the card fills what its column has to spare, and no more: a verdict still fits at 1280 x 800.
                  className={cn(sideBySide && "@5xl:min-h-0 @5xl:flex-1")}
                  card={session.queue[0]}
                  mode={mode}
                  learningLanguage={learningLanguage}
                  answerLanguage={answerLanguage}
                  phase={phaseOf(session)}
                  showing={showing}
                  soundOn={soundOn}
                  onPlay={think.onPlay}
                />
                {session.status !== "prompt" ? (
                  <AnswerBreakdown
                    card={session.queue[0]}
                    learningLanguage={learningLanguage}
                    answerLanguage={answerLanguage}
                    meeting={session.status === "meet"}
                    verdict={
                      session.status === "answered" &&
                      session.evaluation !== null &&
                      session.answer !== null ? (
                        <AnswerVerdict
                          evaluation={session.evaluation}
                          answer={session.answer}
                          answerLanguage={typedLanguage}
                        />
                      ) : null
                    }
                  />
                ) : exerciseKind(session.queue[0].exercise) === "flip" ? (
                  <FlipButton
                    onFlip={() => {
                      beforeReveal()
                      dispatch({ type: "FLIP", elapsedMs: think.elapsedMs() })
                    }}
                  />
                ) : (
                  <>
                    <AnswerForm
                      answerLanguage={typedLanguage}
                      onSubmit={(answer) => {
                        beforeReveal()
                        dispatch({
                          type: "SUBMIT",
                          answer,
                          elapsedMs: think.elapsedMs(),
                        })
                      }}
                    />
                    <RevealButton
                      onReveal={() => {
                        beforeReveal()
                        dispatch({
                          type: "REVEAL",
                          elapsedMs: think.elapsedMs(),
                        })
                      }}
                    />
                  </>
                )}
              </div>
              {sideBySide ? (
                <MnemonicFrame
                  // Keyed so each word opens on its own first mnemonic.
                  key={showing}
                  card={session.queue[0]}
                  learningLanguage={learningLanguage}
                  answerLanguage={answerLanguage}
                  remembersChoice={session.status === "meet"}
                  className={
                    session.status === "meet"
                      ? undefined
                      : "animate-in duration-300 fade-in slide-in-from-bottom-2 motion-reduce:animate-none"
                  }
                />
              ) : null}
            </div>
          )}
        </div>
      </main>
      {/* Outside <main> so it can span the bottom of the screen, as the header spans the top. */}
      {limitReached === null && session.status === "meet" ? (
        <MeetDock
          // Meeting a word saves nothing (#241): the next word, or the practice, comes up.
          onNext={() => {
            moveOn({ type: "NEXT" })
          }}
          onKnow={
            canMarkKnown(session.queue[0].progress)
              ? () => {
                  moveOn({
                    type: "KNOW",
                    elapsedMs: think.elapsedMs(),
                    now: new Date(),
                    grading: scheduling,
                  })
                }
              : undefined
          }
        />
      ) : null}
      {limitReached === null && session.status === "answered" ? (
        <OutcomeDock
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
          grading={inputs.grading}
          onResolve={(outcome) => {
            moveOn({
              type: "RESOLVE",
              outcome,
              now: new Date(),
              grading: scheduling,
            })
          }}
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
