import { applyOutcome, spellingOutcome } from "@workspace/core/srs/outcome"
import {
  createProgress,
  type CardProgress,
  type ScheduleOptions,
} from "@workspace/core/srs/progress"
import type { SessionReview } from "@workspace/core/study/session-reducer"
import { checksSpelling } from "@workspace/core/study/exercise"
import { capElapsedMs } from "@workspace/core/study/timing"
import type { ReviewSubmission } from "@workspace/schemas/srs/review"

/**
 * Turns reported reviews into each card's new progress and one log entry per
 * review. Pure: the route loads the progress and passes the server's `now`.
 */

/**
 * One `reviews` row: core's log entry (outcome, rating, the card before it),
 * plus the response time and the client's review id.
 */
export type RecordedReview = SessionReview & { readonly reviewId: string }

export type AppliedReviews = {
  /** Each reviewed card's progress afterwards, once per card. */
  readonly progress: CardProgress[]
  /** One entry per review, in the order they were applied. */
  readonly recorded: RecordedReview[]
  /** Each strictly spelled card's spelling track afterwards, once per card (#147). */
  readonly spelling: CardProgress[]
}

// No study session lasts a day. A gap longer than that is a broken clock.
const MAX_GAP_MS = 24 * 60 * 60 * 1000

/**
 * Server-clock times: the last review is `now` and earlier ones keep their gaps,
 * never backwards nor over a day. See apps/api/README.md, `POST /api/reviews`.
 */
export function reviewTimes(reviewedAt: readonly string[], now: Date): Date[] {
  const last = reviewedAt.at(-1)
  if (last === undefined) return []
  const lastMs = Date.parse(last)

  let previousMs = -Infinity
  return reviewedAt.map((iso) => {
    const behindMs = Math.min(Math.max(0, lastMs - Date.parse(iso)), MAX_GAP_MS)
    previousMs = Math.max(previousMs, now.getTime() - behindMs)
    return new Date(previousMs)
  })
}

/**
 * Applies reviews oldest first, scheduling from saved progress: a client reports outcomes, never a schedule.
 * Response times are capped again, never trusted. `options` may differ per card: each course's own goal (#315).
 */
export function applyReviews(
  saved: readonly CardProgress[],
  reviews: readonly ReviewSubmission[],
  now: Date,
  options: ScheduleOptions | ((cardId: string) => ScheduleOptions) = {},
  savedSpelling: readonly CardProgress[] = []
): AppliedReviews {
  const optionsFor =
    typeof options === "function" ? options : (): ScheduleOptions => options
  const progress = new Map(saved.map((card) => [card.cardId, card]))
  const spelling = new Map(savedSpelling.map((card) => [card.cardId, card]))
  const spelled = new Set<string>()
  const times = reviewTimes(
    reviews.map((review) => review.reviewedAt),
    now
  )

  const recorded = reviews.map((review, index): RecordedReview => {
    const at = times[index] ?? now
    const before =
      progress.get(review.cardId) ?? createProgress(review.cardId, at)
    const after = applyOutcome(
      before,
      review.outcome,
      at,
      optionsFor(review.cardId)
    )
    progress.set(review.cardId, after.progress)
    // Spelling only means something for the word typed in the learning language.
    const checked = checksSpelling(review.exercise) ? review.spelling : null
    // A second memory, rated only by strict checks, at the same desired retention.
    const spellingRated = spellingOutcome(checked)
    if (spellingRated !== null) {
      const track =
        spelling.get(review.cardId) ?? createProgress(review.cardId, at)
      spelling.set(
        review.cardId,
        applyOutcome(track, spellingRated, at, optionsFor(review.cardId))
          .progress
      )
      spelled.add(review.cardId)
    }
    return {
      ...after.log,
      reviewId: review.reviewId,
      exercise: review.exercise,
      durationMs:
        review.durationMs === null ? null : capElapsedMs(review.durationMs),
      spelling: checked,
    }
  })

  const reviewed = new Set(reviews.map((review) => review.cardId))
  return {
    progress: [...reviewed].flatMap((cardId) => progress.get(cardId) ?? []),
    recorded,
    spelling: [...spelled].flatMap((cardId) => spelling.get(cardId) ?? []),
  }
}
