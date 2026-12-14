import { damerauLevenshtein } from "./edit-distance"
import {
  letters,
  normalizeAnswer,
  plainForms,
  removeAccents,
  stripAccents,
} from "./normalize"
import { answerPolicy, typosAllowed, type AnswerPolicy } from "./policy"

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
   * Words that are right for the prompt but not the one the card teaches, like estar for "to be"
   * on ser's card. Typed with at most wrong accents, and no accepted answer close, they are `near`.
   */
  readonly otherWords?: readonly string[]
  /** BCP 47 tag of the answer's language, as `exerciseLanguage` gives it. Picks the `answerPolicy` (#135). */
  readonly language?: string
  /** Overrides the language's policy, as a strict mode would (#147). */
  readonly policy?: AnswerPolicy
}

/**
 * Compare what the learner typed with a card's accepted answer or answers.
 * Pure; the language only picks the policy (#135).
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

  const policy = options.policy ?? answerPolicy(options.language)
  const typed = normalizeAnswer(actual, policy)
  if (typed === "") return { verdict: "wrong" }

  let best: Evaluation = { verdict: "wrong" }
  for (const answer of accepted) {
    const result = compare(answer, typed, policy)
    if (rank(result) < rank(best)) best = result
    if (best.verdict === "exact") break
  }
  return best.verdict === "wrong"
    ? otherWord(options.otherWords ?? [], typed, policy)
    : best
}

/** No typos forgiven: a slip toward another word is more likely a miss than a match. */
function otherWord(
  words: readonly string[],
  typed: string,
  policy: AnswerPolicy
): Evaluation {
  const plainTyped = stripAccents(typed)
  const word = words.find((candidate) => {
    const target = normalizeAnswer(candidate, policy)
    return target !== "" && plainForms(target, policy).includes(plainTyped)
  })
  return word === undefined
    ? { verdict: "wrong" }
    : { verdict: "near", matched: word, reason: "other-word", typos: 0 }
}

function compare(
  answer: string,
  typed: string,
  policy: AnswerPolicy
): Evaluation {
  const target = normalizeAnswer(answer, policy)
  if (target === "") return { verdict: "wrong" }
  if (target === typed) return { verdict: "exact", matched: answer }

  const typos =
    policy.accentMiss !== "typo"
      ? typosBesideAccents(target, typed, policy)
      : damerauLevenshtein(letters(target), letters(typed))
  if (typos === 0) {
    return { verdict: "near", matched: answer, reason: "accent", typos }
  }
  if (typos <= typosAllowed(letters(removeAccents(target)).length, policy)) {
    return { verdict: "near", matched: answer, reason: "typo", typos }
  }
  return { verdict: "wrong" }
}

/** Edits left once accents are ignored, against the closest way to type the answer without them. */
function typosBesideAccents(
  target: string,
  typed: string,
  policy: AnswerPolicy
): number {
  const plainTyped = letters(stripAccents(typed))
  return Math.min(
    ...plainForms(target, policy).map((form) =>
      damerauLevenshtein(letters(form), plainTyped)
    )
  )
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
