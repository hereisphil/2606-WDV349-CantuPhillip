import type { Evaluation } from "./evaluate"
import { normalizeAnswer } from "./normalize"
import { answerPolicy, type AnswerPolicy } from "./policy"

export type ChoiceOptions = {
  /** Picks right for the prompt but not the card's own word, like estar on ser's card: `near`, `other-word`. */
  readonly otherWords?: readonly string[]
  /** BCP 47 tag of the options' language. Picks the policy that decides when two options are the same. */
  readonly language?: string
  readonly policy?: AnswerPolicy
}

/**
 * A multiple-choice task (#135): the learner picked `picked` from the options shown. The same `Evaluation`
 * as a typed answer, so `outcomeChoices` and the dock need nothing new. A pick is never a typo.
 */
export function evaluateChoice(
  expected: string | readonly string[],
  picked: string,
  options: ChoiceOptions = {}
): Evaluation {
  const accepted = typeof expected === "string" ? [expected] : expected
  if (accepted.length === 0) {
    throw new RangeError("evaluateChoice needs at least one expected answer")
  }
  const policy = options.policy ?? answerPolicy(options.language)
  const choice = normalizeAnswer(picked, policy)
  if (choice === "") return { verdict: "wrong" }

  const same = (option: string): boolean =>
    normalizeAnswer(option, policy) === choice
  const matched = accepted.find(same)
  if (matched !== undefined) return { verdict: "exact", matched }
  const other = options.otherWords?.find(same)
  return other === undefined
    ? { verdict: "wrong" }
    : {
        verdict: "near",
        matched: other,
        reason: "other-word",
        typos: 0,
        differences: [],
      }
}
