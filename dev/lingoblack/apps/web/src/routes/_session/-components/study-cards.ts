import { createProgress } from "@workspace/core/srs/progress"
import {
  pickExercise,
  type Exercise,
  type ExerciseMaterials,
} from "@workspace/core/study/exercise"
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

/** The exercises the study page can draw. The term (#247) and picture (#248) cards add theirs. */
const DRAWN: ReadonlySet<Exercise> = new Set([
  "meaning-typed",
  "listening-flip",
])

/**
 * Gives each card the exercise it is tested by this session, with core's `pickExercise`. `audio` is whether the
 * browser has a voice for the course's language (`hasVoiceFor`), so a listening card is never silent.
 */
export function withExercises(
  cards: readonly ProgressCard[],
  { audio, random }: { audio: boolean; random: () => number }
): SessionStudyCard[] {
  const materials: ExerciseMaterials = { audio, meaningPicture: false }
  return cards.map((card) => {
    const picked = pickExercise(card.progress, materials, random)
    return { ...card, exercise: DRAWN.has(picked) ? picked : "meaning-typed" }
  })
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
