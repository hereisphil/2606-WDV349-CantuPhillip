import type { CardProgress } from "../srs/progress"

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
  /** Other words with the first meaning, like estar for ser: the API's `sameMeaning` (#247). */
  readonly sameMeaning?: readonly string[] | undefined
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

/**
 * Words that are right for the prompt but not the card's own, graded `near` by the Evaluator:
 * estar when ser's meaning, "to be", is the prompt. None when the word is the prompt.
 */
export function exerciseOtherWords(card: ExerciseCard): readonly string[] {
  switch (card.exercise) {
    case "meaning-typed":
    case "listening-flip":
      return []
    case "term-typed":
    case "picture-flip":
      return card.sameMeaning ?? []
  }
}

/** What a card has that some exercises need. */
export type ExerciseMaterials = {
  /** The word can be played aloud in its language (#246). */
  readonly audio: boolean
  /** The card has a picture of its meaning, never the mnemonic's (#248). */
  readonly meaningPicture: boolean
}

/**
 * How to test a word this session. A word not yet in review is tested as it
 * always was; one in review gets any exercise it has, picked at random.
 */
export function pickExercise(
  progress: CardProgress,
  materials: ExerciseMaterials,
  random: () => number,
  /** The exercises the app can draw. `meaning-typed` is always one. */
  drawable: readonly Exercise[] = EXERCISES
): Exercise {
  if (progress.state !== "review") return "meaning-typed"
  const offered = EXERCISES.filter((exercise) => {
    if (exercise !== "meaning-typed" && !drawable.includes(exercise)) {
      return false
    }
    switch (exercise) {
      case "meaning-typed":
      case "term-typed":
        return true
      case "listening-flip":
        return materials.audio
      case "picture-flip":
        return materials.meaningPicture
    }
  })
  const index = Math.min(
    Math.floor(random() * offered.length),
    offered.length - 1
  )
  return offered[index] ?? "meaning-typed"
}
