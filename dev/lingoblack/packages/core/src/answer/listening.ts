import { evaluateAnswer, type Evaluation } from "./evaluate"
import type { AnswerPolicy } from "./policy"

export type DictationOptions = {
  /** Words that sound the same, like verre and vers for vert: the ear can't tell them apart, so `near`, `other-word`. */
  readonly homophones?: readonly string[]
  /** BCP 47 tag of the word's language: the course's learning language. */
  readonly language?: string
  readonly policy?: AnswerPolicy
}

/**
 * A dictation task (#135): the learner heard the word and typed it in its own language. Checked like a
 * typed answer with the learning language's policy; a homophone is right for what was heard, not the card's.
 */
export function evaluateDictation(
  term: string,
  typed: string,
  { homophones = [], language, policy }: DictationOptions = {}
): Evaluation {
  return evaluateAnswer(term, typed, {
    otherWords: homophones,
    ...(language !== undefined && { language }),
    ...(policy !== undefined && { policy }),
  })
}
