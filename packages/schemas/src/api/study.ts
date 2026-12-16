import { z } from "zod"

import { CARD_TEXT_LIMITS, cardSchema } from "../content/card"
import { courseSchema } from "../content/course"
import { idSchema } from "../content/id"
import { timeZoneSchema } from "../locale/time-zone"
import { cardProgressSchema } from "../srs/progress"

/** Core's `StudyMode`: due cards, new cards, or ones often forgotten. */
export const studyModeSchema = z.enum(["review", "learn", "practice"])

export type StudyModeData = z.infer<typeof studyModeSchema>

/**
 * The most cards a review or practice session sends, most needed first (#182).
 * Learn is already bounded by the daily limit and `extra`.
 */
export const MAX_SESSION_CARDS = 100

/** The most new words one "learn more" may ask for past today's limit. */
export const MAX_EXTRA_NEW_CARDS = 100

/** The path params of `GET /api/courses/:courseId/study`. */
export const studyParamsSchema = z.object({
  courseId: idSchema,
})

export type StudyParams = z.infer<typeof studyParamsSchema>

/**
 * The query string of `GET /api/courses/:courseId/study`. A query string is
 * all text, so `extra` is coerced from `"10"` to `10`.
 */
export const studyQuerySchema = z.object({
  mode: studyModeSchema.default("review"),
  /** New cards to add past today's limit. Only `learn` uses it. */
  extra: z.coerce.number().int().positive().max(MAX_EXTRA_NEW_CARDS).optional(),
  /** Where the viewer is, for "today" in the daily new-word limit. */
  timeZone: timeZoneSchema.default("UTC"),
})

export type StudyQuery = z.infer<typeof studyQuerySchema>

/**
 * A card with the viewer's progress on it: everything the session reducer in
 * `@workspace/core` needs. A card they have never seen arrives as `new`.
 */
export const studyCardSchema = cardSchema.extend({
  progress: cardProgressSchema,
  /**
   * Other words in the course that the first answer also translates to, from core's
   * `sameMeaningTerms` (#247). A card asking for the word accepts them as near. Absent when none.
   */
  sameMeaning: z
    .array(z.string().min(1).max(CARD_TEXT_LIMITS.term))
    .max(CARD_TEXT_LIMITS.answers)
    .optional(),
  /**
   * The word's spelling track (#147): FSRS progress on writing it exactly, apart from recalling it.
   * Absent until the learner has spelled it strictly once.
   */
  spelling: cardProgressSchema.optional(),
})

export type StudyCardData = z.infer<typeof studyCardSchema>

/**
 * `GET /api/courses/:courseId/study`: one session's cards in study order. The
 * server picks them, so a client never decides what is due. May be empty.
 */
export const studySessionSchema = z.object({
  course: courseSchema,
  mode: studyModeSchema,
  cards: z.array(studyCardSchema),
  /**
   * Never-studied words this session leaves out, so a finished learn session can offer more (#258).
   * Always 0 for review and practice.
   */
  newLeft: z.number().int().nonnegative(),
})

export type StudySession = z.infer<typeof studySessionSchema>
