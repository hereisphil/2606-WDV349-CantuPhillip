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

/** What the learner has to produce: the meaning when the word is the prompt, the word otherwise. */
export type ExerciseAsks = "meaning" | "term"

const ASKS = {
  "meaning-typed": "meaning",
  "listening-flip": "meaning",
  "term-typed": "term",
  "picture-flip": "term",
} as const satisfies Record<Exercise, ExerciseAsks>

export function exerciseAsks(exercise: Exercise): ExerciseAsks {
  return ASKS[exercise]
}

/**
 * Whether the learner types the word itself, in the learning language: the only answer whose
 * spelling is checked and tracked (#147). A meaning is typed in their own language.
 */
export function checksSpelling(exercise: Exercise): boolean {
  return exerciseKind(exercise) === "typed" && exerciseAsks(exercise) === "term"
}

/** A course's two languages, as BCP 47 tags. */
export type CourseLanguages = {
  /** The terms'. */
  readonly learning: string
  /** The meanings'. */
  readonly answer: string
}

/**
 * The language the learner answers in: the learning language when the word is asked (#247), the answer
 * language when the meaning is. It picks the Evaluator's policy (#135) and the answer field's `lang`.
 */
export function exerciseLanguage(
  exercise: Exercise,
  languages: CourseLanguages
): string {
  return exerciseAsks(exercise) === "term"
    ? languages.learning
    : languages.answer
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
  /** The author says capitals don't matter for this word, even in strict spelling (#147). */
  readonly ignoreCase?: boolean | undefined
}

/**
 * The answers this exercise asks for, any one right: the meanings when the
 * word is the prompt, the word when the meaning or a picture is.
 */
export function exerciseAnswers(card: ExerciseCard): readonly string[] {
  return exerciseAsks(card.exercise) === "term" ? [card.term] : card.answers
}

/**
 * Words that are right for the prompt but not the card's own, graded `near` by the Evaluator:
 * estar when ser's meaning, "to be", is the prompt. None when the word is the prompt.
 */
export function exerciseOtherWords(card: ExerciseCard): readonly string[] {
  return exerciseAsks(card.exercise) === "term" ? (card.sameMeaning ?? []) : []
}

/** What a card has that some exercises need. */
export type ExerciseMaterials = {
  /** The word can be played aloud in its language (#246). */
  readonly audio: boolean
  /** The card has a picture of its meaning, never the mnemonic's (#248). */
  readonly meaningPicture: boolean
  /** The learner spells strictly and the word's spelling track is due (`spellingDue`, #147). */
  readonly spellingDue?: boolean | undefined
}

/**
 * Whether a word's spelling should be tested now, under strict spelling (#147): its spelling
 * track is due, or it has none yet. A word not yet in review is tested for its meaning first.
 */
export function spellingDue(
  progress: CardProgress,
  spelling: CardProgress | undefined,
  now: Date
): boolean {
  if (progress.state !== "review") return false
  return spelling === undefined || Date.parse(spelling.due) <= now.getTime()
}

/**
 * How to test a word this session: packages/core/README.md, "Exercises". A word
 * in review gets any exercise it has at random, or is typed when its spelling is due.
 */
export function pickExercise(
  progress: CardProgress,
  materials: ExerciseMaterials,
  random: () => number
): Exercise {
  if (progress.state !== "review") return "meaning-typed"
  // Strict spelling is graded only on the word typed in its language.
  if (materials.spellingDue === true) return "term-typed"
  const offered = EXERCISES.filter((exercise) => {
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
