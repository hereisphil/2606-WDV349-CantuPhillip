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

/** A picture of what a word means, never its mnemonic's picture (#137, #248). */
export type { MeaningImage } from "@workspace/schemas/content/card"

/** A card's content, as the study screens use it. */
export type StudyCard = Card

/** A card with the viewer's progress on it, as the API sends it. */
export type ProgressCard = StudyCardData

/**
 * A card in a study session: what `@workspace/core`'s session reducer
 * schedules, tested by its `exercise` (#245).
 */
export type SessionStudyCard = ProgressCard & { readonly exercise: Exercise }

type WithExercisesOptions = {
  /** A number in [0, 1), like `Math.random`. */
  random: () => number
  /** Whether the browser has a voice for the course's language (`hasVoiceFor`), so a listening card is never silent. */
  audio: boolean
}

/** Gives each card the exercise it is tested by this session (`pickExercise`). */
export function withExercises(
  cards: readonly ProgressCard[],
  { random, audio }: WithExercisesOptions
): SessionStudyCard[] {
  return cards.map((card) => ({
    ...card,
    exercise: pickExercise(
      card.progress,
      { audio, meaningPicture: card.meaningImage !== undefined },
      random
    ),
  }))
}
