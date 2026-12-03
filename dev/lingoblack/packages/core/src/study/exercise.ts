/**
 * One way to test a word (#245). Every exercise rates the same FSRS progress;
 * which one a review used is logged, in case directions split later (#137).
 */
export const EXERCISES = [
  "meaning-typed",
  "listening-flip",
  "term-typed",
  "picture-flip",
] as const

/** What each one asks of the learner: packages/core/README.md, "Exercises". */
export type Exercise = (typeof EXERCISES)[number]

/**
 * `typed`: the Evaluator checks what the learner typed. `flip`: the learner
 * thinks of the answer, flips the card, and rates themselves.
 */
export type ExerciseKind = "typed" | "flip"

const KIND = {
  "meaning-typed": "typed",
  "listening-flip": "flip",
  "term-typed": "typed",
  "picture-flip": "flip",
} as const satisfies Record<Exercise, ExerciseKind>

export function exerciseKind(exercise: Exercise): ExerciseKind {
  return KIND[exercise]
}

/** What an exercise needs from a card to know its answer. */
export type ExerciseCard = {
  readonly exercise: Exercise
  /** The word, in the learning language. */
  readonly term: string
  /** Accepted meanings, in the answer language. */
  readonly answers: readonly string[]
}

/**
 * The answers this exercise asks for, any one right: the meanings when the
 * word is the prompt, the word when the meaning or a picture is.
 */
export function exerciseAnswers(card: ExerciseCard): readonly string[] {
  switch (card.exercise) {
    case "meaning-typed":
    case "listening-flip":
      return card.answers
    case "term-typed":
    case "picture-flip":
      return [card.term]
  }
}
