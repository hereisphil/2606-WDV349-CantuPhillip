import { z } from "zod"

/** The new words a day a learner may pick in Learning Settings (#249). */
export const NEW_WORDS_PER_DAY_CHOICES = [5, 10, 15, 20] as const

export type NewWordsPerDay = (typeof NEW_WORDS_PER_DAY_CHOICES)[number]

export const newWordsPerDaySchema = z.literal(NEW_WORDS_PER_DAY_CHOICES)

/**
 * How a learner grades a card (#133): `assistive` lets the answer narrow the
 * choices, `simple` is missed or got it, `full` always offers all four.
 */
export const GRADING_MODE_CHOICES = ["assistive", "simple", "full"] as const

export const gradingModeSchema = z.enum(GRADING_MODE_CHOICES)

export type GradingModeData = z.infer<typeof gradingModeSchema>

/**
 * FSRS desired retention a learner may pick (#133): the chance of remembering
 * a word when it comes due. More means more reviews.
 */
export const DESIRED_RETENTION_CHOICES = [0.85, 0.9, 0.95] as const

export type DesiredRetention = (typeof DESIRED_RETENTION_CHOICES)[number]

export const desiredRetentionSchema = z.literal(DESIRED_RETENTION_CHOICES)

/**
 * One learner's Learning Settings, the defaults if never saved. `autoPlay`: words play on their own (#239).
 * `classroomMode`: leaving the window pauses a session (#134). `showFsrsNames`: Again, Hard, Good, Easy (#133).
 */
export const learnerSettingsSchema = z.object({
  newWordsPerDay: newWordsPerDaySchema,
  autoPlay: z.boolean(),
  gradingMode: gradingModeSchema,
  desiredRetention: desiredRetentionSchema,
  showFsrsNames: z.boolean(),
  classroomMode: z.boolean(),
})

export type LearnerSettings = z.infer<typeof learnerSettingsSchema>

/** What a learner who never saved any settings has. */
export const DEFAULT_LEARNER_SETTINGS = {
  newWordsPerDay: 10,
  autoPlay: true,
  gradingMode: "assistive",
  desiredRetention: 0.9,
  showFsrsNames: false,
  classroomMode: false,
} as const satisfies LearnerSettings

/**
 * `PUT /api/settings`: every setting, every time. A key the API does not know
 * is refused, so a typo never looks saved.
 */
export const updateLearnerSettingsRequestSchema = learnerSettingsSchema.strict()

export type UpdateLearnerSettingsRequest = z.infer<
  typeof updateLearnerSettingsRequestSchema
>
