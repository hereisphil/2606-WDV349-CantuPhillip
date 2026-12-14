import { damerauLevenshtein } from "./edit-distance"
import { normalizeAnswer, removeAccents, stripAccents } from "./normalize"
import {
  SPELLING_DIFFERENCE_KINDS,
  spellingDifferences,
  strictForm,
  type SpellingDifference,
  type SpellingDifferenceKind,
} from "./spelling"

/**
 * Why a `near` answer isn't exact. `case`, `punctuation` and `spacing` come only from strict
 * spelling (#147), for an answer the forgiving check calls exact.
 */
export type NearReason =
  "accent" | "typo" | "other-word" | "case" | "punctuation" | "spacing"

/**
 * How a typed answer compares with the expected one; `matched` is the closest
 * accepted answer as written. Verdicts: Evaluator in packages/core/README.md.
 */
export type Evaluation =
  | { readonly verdict: "exact"; readonly matched: string }
  | {
      readonly verdict: "near"
      readonly matched: string
      /** `other-word`: another word right for the prompt, not this card's (#247). `matched` is that word. */
      readonly reason: NearReason
      /** Edits needed once accents are ignored; 0 for `accent` and `other-word`. */
      readonly typos: number
      /** Where the answer differs from `matched`, to teach the fix (#147). None for `other-word`. */
      readonly differences: readonly SpellingDifference[]
    }
  | { readonly verdict: "wrong" }

/**
 * `assistive` (the default) forgives case, spacing and punctuation. `strict` holds the answer to
 * how it is written, with only what nobody can see removed (`strictForm`, #147).
 */
export type Strictness = "assistive" | "strict"

export type EvaluateOptions = {
  /**
   * Words that are right for the prompt but not the one the card teaches, like estar for "to be"
   * on ser's card. Typed with at most wrong accents, and no accepted answer close, they are `near`.
   */
  readonly otherWords?: readonly string[]
  readonly strictness?: Strictness
  /** Strict only: whether capitals count. True unless the card's author said not (`ignoreCase`). */
  readonly caseMatters?: boolean
}

/** Share of the expected answer's characters that may be typos: none for 1–3 characters, 1 for 4–7. */
const TYPO_RATIO = 0.25
/** Most typos forgiven however long the answer is: reached at 8 characters. */
const MAX_TYPOS = 2

/**
 * Compare what the learner typed with a card's accepted answer or answers.
 * Pure and locale-independent; per-language rules are post-capstone (#135).
 */
export function evaluateAnswer(
  expected: string | readonly string[],
  actual: string,
  options: EvaluateOptions = {}
): Evaluation {
  const accepted = typeof expected === "string" ? [expected] : expected
  if (accepted.length === 0) {
    throw new RangeError("evaluateAnswer needs at least one expected answer")
  }

  const typed = normalizeAnswer(actual)
  if (typed === "") return { verdict: "wrong" }

  const { strictness = "assistive", caseMatters = true } = options
  if (strictness === "strict") {
    const asTyped = strictForm(actual)
    const written = accepted.find((answer) =>
      caseMatters
        ? strictForm(answer) === asTyped
        : strictForm(answer).toLowerCase() === asTyped.toLowerCase()
    )
    if (written !== undefined) return { verdict: "exact", matched: written }
  }

  let best: Evaluation = { verdict: "wrong" }
  for (const answer of accepted) {
    const result = compare(answer, typed, actual)
    if (rank(result) < rank(best)) best = result
    if (best.verdict === "exact") break
  }
  if (best.verdict === "wrong") {
    return otherWord(options.otherWords ?? [], typed)
  }
  return strictness === "strict" ? strictly(best, actual, caseMatters) : best
}

/** What the forgiving check let pass, held to how it is written: "Canción" typed "cancion". */
function strictly(
  evaluation: Exclude<Evaluation, { verdict: "wrong" }>,
  actual: string,
  caseMatters: boolean
): Evaluation {
  const differences = spellingDifferences(evaluation.matched, actual, {
    caseMatters,
  })
  if (evaluation.verdict === "near") {
    return { ...evaluation, differences }
  }
  if (differences.length === 0) {
    return evaluation
  }
  // Exact once case, spacing and punctuation are ignored, so one of those is what differs.
  const reason =
    STRICT_REASONS.find((kind) =>
      differences.some((difference) => difference.kind === kind)
    ) ?? "punctuation"
  return {
    verdict: "near",
    matched: evaluation.matched,
    reason,
    typos: 0,
    differences,
  }
}

const STRICT_REASONS = [
  "case",
  "punctuation",
  "spacing",
] as const satisfies readonly NearReason[]

/**
 * The verdict recall is graded by. Strict spelling never makes a recalled word harder to
 * schedule: "canción" for "Canción" is exact here, and the slip goes to the spelling track (#147).
 */
export function recallVerdict(evaluation: Evaluation): Evaluation["verdict"] {
  return evaluation.verdict === "near" &&
    (STRICT_REASONS as readonly NearReason[]).includes(evaluation.reason)
    ? "exact"
    : evaluation.verdict
}

/**
 * What a typed answer says about spelling, for the review log and the spelling track (#147).
 * `strict`: case, punctuation and spacing were checked too. `errors`: each kind of slip once.
 */
export type SpellingCheck = {
  readonly strict: boolean
  readonly errors: readonly SpellingDifferenceKind[]
}

/**
 * Only for a word the learner recalled: a wrong answer says nothing about spelling, and
 * another right word says nothing about this one's. `null` when nothing was typed.
 */
export function spellingCheck(
  evaluation: Evaluation | null,
  strictness: Strictness
): SpellingCheck | null {
  if (evaluation === null || evaluation.verdict === "wrong") return null
  if (evaluation.verdict === "exact") {
    return { strict: strictness === "strict", errors: [] }
  }
  if (evaluation.reason === "other-word") return null
  return {
    strict: strictness === "strict",
    errors: SPELLING_DIFFERENCE_KINDS.filter((kind) =>
      evaluation.differences.some((difference) => difference.kind === kind)
    ),
  }
}

/** No typos forgiven: a slip toward another word is more likely a miss than a match. */
function otherWord(words: readonly string[], typed: string): Evaluation {
  const plainTyped = stripAccents(typed)
  const word = words.find((candidate) => {
    const target = normalizeAnswer(candidate)
    return target !== "" && stripAccents(target) === plainTyped
  })
  return word === undefined
    ? { verdict: "wrong" }
    : {
        verdict: "near",
        matched: word,
        reason: "other-word",
        typos: 0,
        differences: [],
      }
}

/** `typed` is normalized; `actual` is as typed, for where the slips are. */
function compare(answer: string, typed: string, actual: string): Evaluation {
  const target = normalizeAnswer(answer)
  if (target === "") return { verdict: "wrong" }
  if (target === typed) return { verdict: "exact", matched: answer }

  const plainTarget = stripAccents(target)
  const typos = damerauLevenshtein(plainTarget, stripAccents(typed))
  const reason = typos === 0 ? "accent" : "typo"
  if (typos > allowedTypos(target)) return { verdict: "wrong" }
  return {
    verdict: "near",
    matched: answer,
    reason,
    typos,
    // Forgiving: only the slips it counts, so a capital it ignores is never marked.
    differences: spellingDifferences(answer, actual, {
      caseMatters: false,
    }).filter(
      (difference) =>
        difference.kind === "accent" || difference.kind === "letters"
    ),
  }
}

/** Counts letters as written, so œil stays 3 letters with no typos, though compared as "oeil". */
function allowedTypos(target: string): number {
  const letters = Array.from(removeAccents(target)).length
  return Math.min(MAX_TYPOS, Math.floor(letters * TYPO_RATIO))
}

function rank(evaluation: Evaluation): number {
  switch (evaluation.verdict) {
    case "exact":
      return 0
    case "near":
      return 1 + evaluation.typos
    case "wrong":
      return Number.POSITIVE_INFINITY
  }
}
