import { createProgress } from "@workspace/core/srs/progress"
import type { Exercise } from "@workspace/core/study/exercise"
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

/** A card's content, as the study screens use it. */
export type StudyCard = Card

/** A card with the viewer's progress on it, as the API sends it. */
export type ProgressCard = StudyCardData

/**
 * A card in a study session: what `@workspace/core`'s session reducer
 * schedules, tested by its `exercise` (#245).
 */
export type SessionStudyCard = ProgressCard & { readonly exercise: Exercise }

/** Gives each card the exercise it is tested by this session. */
export function withExercises(
  cards: readonly ProgressCard[]
): SessionStudyCard[] {
  return cards.map((card) => ({ ...card, exercise: "meaning-typed" }))
}

/**
 * Gives cards with no progress a brand-new one. Only dev previews need it:
 * their fixture cards are not in the database, so the API never sent them.
 */
export function withNewProgress(
  cards: readonly StudyCard[],
  now: Date
): ProgressCard[] {
  return cards.map((card) => ({
    ...card,
    progress: createProgress(card.cardId, now),
  }))
}
