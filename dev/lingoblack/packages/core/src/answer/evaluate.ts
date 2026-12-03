import { damerauLevenshtein } from "./edit-distance"
import { normalizeAnswer, stripAccents } from "./normalize"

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
      readonly reason: "accent" | "typo" | "other-word"
      /** Edits needed once accents are ignored; 0 for `accent` and `other-word`. */
      readonly typos: number
    }
  | { readonly verdict: "wrong" }

export type EvaluateOptions = {
  /**
   * Share of the expected answer's characters that may be typos.
   * Default 0.25: none for 1–3 characters, 1 for 4–7, 2 for 8 or more.
   */
  readonly typoRatio?: number
  /** Most typos forgiven however long the answer is. Default 2. */
  readonly maxTypos?: number
  /**
   * Words that are right for the prompt but not the one the card teaches, like estar for "to be"
   * on ser's card. Typed with at most wrong accents, and no accepted answer close, they are `near`.
   */
  readonly otherWords?: readonly string[]
}

const DEFAULT_TYPO_RATIO = 0.25
const DEFAULT_MAX_TYPOS = 2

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

  let best: Evaluation = { verdict: "wrong" }
  for (const answer of accepted) {
    const result = compare(answer, typed, options)
    if (rank(result) < rank(best)) best = result
    if (best.verdict === "exact") break
  }
  return best.verdict === "wrong"
    ? otherWord(options.otherWords ?? [], typed)
    : best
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
    : { verdict: "near", matched: word, reason: "other-word", typos: 0 }
}

function compare(
  answer: string,
  typed: string,
  options: EvaluateOptions
): Evaluation {
  const target = normalizeAnswer(answer)
  if (target === "") return { verdict: "wrong" }
  if (target === typed) return { verdict: "exact", matched: answer }

  const plainTarget = stripAccents(target)
  const typos = damerauLevenshtein(plainTarget, stripAccents(typed))
  if (typos === 0) {
    return { verdict: "near", matched: answer, reason: "accent", typos }
  }
  if (typos <= allowedTypos(plainTarget, options)) {
    return { verdict: "near", matched: answer, reason: "typo", typos }
  }
  return { verdict: "wrong" }
}

function allowedTypos(target: string, options: EvaluateOptions): number {
  const ratio = options.typoRatio ?? DEFAULT_TYPO_RATIO
  const max = options.maxTypos ?? DEFAULT_MAX_TYPOS
  return Math.min(max, Math.floor(Array.from(target).length * ratio))
}

/** Lower is better: exact, then accent-only, then fewest typos, then wrong. */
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
