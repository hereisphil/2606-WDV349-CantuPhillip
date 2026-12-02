import type { Evaluation } from "../answer/evaluate"
import {
  applyRating,
  previewDue,
  type CardProgress,
  type FsrsRating,
  type ReviewLog,
} from "./progress"

/**
 * How a card went after an answer or a reveal: what the learner picks in the
 * dock. `tough` means got there, but it was a struggle or a guess.
 */
export type AnswerOutcome = "missed" | "tough" | "got_it" | "easy"

/**
 * How a card went, in LingoBlack's terms: stable codes apps map to labels.
 * `known` is "I already know it" on a new word, settled with no test (#158).
 */
export type ReviewOutcome = AnswerOutcome | "known"

/**
 * The Rating Mapper: the one place a LingoBlack outcome becomes an FSRS rating.
 * `known` is Easy: one check weeks later, as people overestimate what they know.
 */
const RATING_FOR_OUTCOME = {
  missed: 1,
  tough: 2,
  got_it: 3,
  easy: 4,
  known: 4,
} as const satisfies Record<ReviewOutcome, FsrsRating>

/** Every answer outcome, from worst to best. */
const ALL_OUTCOMES = [
  "missed",
  "tough",
  "got_it",
  "easy",
] as const satisfies readonly AnswerOutcome[]

export type OutcomeLog = ReviewLog & { readonly outcome: ReviewOutcome }

export type OutcomeReview = {
  readonly progress: CardProgress
  readonly log: OutcomeLog
}

/**
 * The outcomes a learner may pick, best default first. `null` means revealed
 * without typing. On a near answer the learner says typo or struggle.
 */
export function outcomeChoices(
  evaluation: Evaluation | null
): readonly AnswerOutcome[] {
  if (evaluation === null) return ALL_OUTCOMES
  switch (evaluation.verdict) {
    case "exact":
      return ["got_it", "easy"]
    case "near":
      return ["got_it", "tough"]
    case "wrong":
      return ["missed"]
  }
}

/** Schedule a card from how it went. The log records the outcome too. */
export function applyOutcome(
  progress: CardProgress,
  outcome: ReviewOutcome,
  now: Date
): OutcomeReview {
  const { progress: next, log } = applyRating(
    progress,
    RATING_FOR_OUTCOME[outcome],
    now
  )
  return { progress: next, log: { ...log, outcome } }
}

/**
 * Whether "I already know it" is offered: only for a word the learner has
 * never reviewed, never one already in learning or review.
 */
export function canMarkKnown(progress: CardProgress): boolean {
  return progress.state === "new"
}

/**
 * When the card would next be due for each answer outcome, without reviewing
 * it, for hints like "see this again in 5 days".
 */
export function previewOutcomeDue(
  progress: CardProgress,
  now: Date
): Record<AnswerOutcome, string> {
  const due = previewDue(progress, now)
  return {
    missed: due[RATING_FOR_OUTCOME.missed],
    tough: due[RATING_FOR_OUTCOME.tough],
    got_it: due[RATING_FOR_OUTCOME.got_it],
    easy: due[RATING_FOR_OUTCOME.easy],
  }
}
