import { createProgress } from "@workspace/core/srs/progress"
import { pickExercise, type Exercise } from "@workspace/core/study/exercise"
import type { StudyCardData } from "@workspace/schemas/api/study"
import type { Card } from "@workspace/schemas/content/card"

/**
 * Card shapes for a study session. They come from `@workspace/schemas`, the
 * contract `GET /api/courses/:courseId/study` answers with (#112).
 */
export type {
  Mnemonic,
  MnemonicStoryPart,
} from "@workspace/schemas/content/mnemonic"

/** A picture of what a word means, never its mnemonic's picture (#137). */
export type MeaningPicture = {
  readonly src: string
  /** Names the thing in the answer language: "A house". */
  readonly alt: string
}

/**
 * A card's content, as the study screens use it. `meaningPicture` joins the
 * course format with #248; until then only previews have one.
 */
export type StudyCard = Card & { readonly meaningPicture?: MeaningPicture }

/** A card with the viewer's progress on it, as the API sends it. */
export type ProgressCard = StudyCardData & Pick<StudyCard, "meaningPicture">

/**
 * A card in a study session: what `@workspace/core`'s session reducer
 * schedules, tested by its `exercise` (#245).
 */
export type SessionStudyCard = ProgressCard & { readonly exercise: Exercise }

/**
 * The exercises learners get. Each joins when its card is ready: listening
 * once the browser has a voice (#246), production (#247), pictures (#248).
 */
const DRAWABLE_EXERCISES: readonly Exercise[] = [
  "meaning-typed",
  "listening-flip",
  "term-typed",
]

type WithExercisesOptions = {
  /** Like `Math.random`. Previews pass `seededRandom` so they stay the same. */
  random: () => number
  /** Whether the browser has a voice for the course's language (`hasVoiceFor`), so a listening card is never silent. */
  audio: boolean
  drawable?: readonly Exercise[]
}

/** Gives each card the exercise it is tested by this session (`pickExercise`). */
export function withExercises(
  cards: readonly ProgressCard[],
  { random, audio, drawable = DRAWABLE_EXERCISES }: WithExercisesOptions
): SessionStudyCard[] {
  return cards.map((card) => ({
    ...card,
    exercise: pickExercise(
      card.progress,
      { audio, meaningPicture: card.meaningPicture !== undefined },
      random,
      drawable
    ),
  }))
}

/**
 * Gives cards with no progress a brand-new one. Only dev previews need it:
 * their fixture cards are not in the database, so the API never sent them.
 */
export function withNewProgress(
  cards: readonly (StudyCard & Pick<ProgressCard, "sameMeaning">)[],
  now: Date
): ProgressCard[] {
  return cards.map((card) => ({
    ...card,
    progress: createProgress(card.cardId, now),
  }))
}
