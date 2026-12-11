import type { Evaluation } from "../answer/evaluate"
import { normalizeAnswer } from "../answer/normalize"
import type { AnswerOutcome, GradingMode } from "../srs/outcome"
import type { CardProgress } from "../srs/progress"

// Timing only suggests an outcome; the learner confirms, so a break never
// costs a card. Apps measure it, paused while the tab is hidden.

/** Past this, a response time says more about the learner's day than the card. */
export const MAX_INFORMATIVE_MS = 30_000

/** Time to read the prompt and start answering. */
const BASE_MS = 2_000
const PER_CHARACTER_MS = 300

/**
 * A review's `durationMs`: whole ms, capped at `MAX_INFORMATIVE_MS`, `null`
 * for a broken timer. Rounded because the API takes whole milliseconds.
 */
export function capElapsedMs(elapsedMs: number): number | null {
  if (!Number.isFinite(elapsedMs) || elapsedMs < 0) return null
  return Math.round(Math.min(elapsedMs, MAX_INFORMATIVE_MS))
}

export type SuggestOutcomeInput = {
  readonly evaluation: Evaluation | null
  /** From `capElapsedMs`. */
  readonly elapsedMs: number | null
  readonly progress: CardProgress
}

/**
 * An outcome to pre-highlight, or `null`. Never `easy` on a first review, as
 * FSRS-7 puts a first "easy" about 54 days out. Rules: packages/core/README.md.
 */
export function suggestOutcome({
  evaluation,
  elapsedMs,
  progress,
}: SuggestOutcomeInput): AnswerOutcome | null {
  if (evaluation === null || evaluation.verdict === "wrong") return null
  if (elapsedMs === null || elapsedMs >= MAX_INFORMATIVE_MS) return null

  const quick = quickMs(evaluation.matched)
  if (evaluation.verdict === "exact") {
    return elapsedMs <= quick && progress.state !== "new" ? "easy" : null
  }
  if (elapsedMs <= quick) return "got_it"
  if (elapsedMs >= quick * 2) return "tough"
  return null
}

export type SuggestFlipOutcomeInput = {
  /** The answer the learner had to think of: `exerciseAnswers(card)[0]`. */
  readonly answer: string
  /** From the prompt to the flip, from `capElapsedMs`. */
  readonly elapsedMs: number | null
}

/**
 * A flip card's outcome to pre-highlight, or `null` for the default ("got it").
 * A slow flip moves it down, never up past `got_it`.
 */
export function suggestFlipOutcome({
  answer,
  elapsedMs,
}: SuggestFlipOutcomeInput): AnswerOutcome | null {
  if (elapsedMs === null || elapsedMs >= MAX_INFORMATIVE_MS) return null
  const quick = quickMs(answer)
  if (elapsedMs >= quick * 4) return "missed"
  if (elapsedMs >= quick * 2) return "tough"
  return null
}

/**
 * What opened the outcome choices: a typed answer the Evaluator checked, a reveal
 * without typing (`evaluation: null`), or a flip card turned over (#245).
 */
export type Attempt =
  | { readonly kind: "typed"; readonly evaluation: Evaluation | null }
  | {
      readonly kind: "flip"
      /** What the learner had to think of: `exerciseAnswers(card)[0]`. */
      readonly answer: string
    }

/**
 * The outcome Enter confirms, or `null` on a near miss: the timing nudge, else got it or missed, never "easy".
 * In `simple` mode a nudge to "tough" or "easy" is "got it" (#133). Rules: packages/core/README.md.
 */
export function defaultOutcome(
  attempt: Attempt,
  elapsedMs: number | null,
  progress: CardProgress,
  mode: GradingMode = "assistive"
): AnswerOutcome | null {
  const outcome = assistiveDefault(attempt, elapsedMs, progress)
  return mode === "simple" && (outcome === "tough" || outcome === "easy")
    ? "got_it"
    : outcome
}

function assistiveDefault(
  attempt: Attempt,
  elapsedMs: number | null,
  progress: CardProgress
): AnswerOutcome | null {
  if (attempt.kind === "flip") {
    return suggestFlipOutcome({ answer: attempt.answer, elapsedMs }) ?? "got_it"
  }
  const { evaluation } = attempt
  const suggested = suggestOutcome({ evaluation, elapsedMs, progress })
  if (suggested !== null) return suggested
  if (evaluation === null) return "missed"
  switch (evaluation.verdict) {
    case "exact":
      return "got_it"
    case "near":
      return null
    case "wrong":
      return "missed"
  }
}

function quickMs(answer: string): number {
  return BASE_MS + PER_CHARACTER_MS * Array.from(normalizeAnswer(answer)).length
}
