import { z } from "zod"

/** The new words a day a learner may pick in Learning Settings (#249). */
export const NEW_WORDS_PER_DAY_CHOICES = [5, 10, 15, 20] as const

export type NewWordsPerDay = (typeof NEW_WORDS_PER_DAY_CHOICES)[number]

export const newWordsPerDaySchema = z.literal(NEW_WORDS_PER_DAY_CHOICES)

/**
 * One learner's Learning Settings. `autoPlay`: each word plays on its own when
 * its card comes up (#239). A learner who never saved any has the defaults.
 */
export const learnerSettingsSchema = z.object({
  newWordsPerDay: newWordsPerDaySchema,
  autoPlay: z.boolean(),
})

export type LearnerSettings = z.infer<typeof learnerSettingsSchema>

export const DEFAULT_LEARNER_SETTINGS = {
  newWordsPerDay: 10,
  autoPlay: true,
} as const satisfies LearnerSettings

/**
 * `PUT /api/settings`: both settings, every time. A key the API does not know
 * is refused, so a typo never looks saved.
 */
export const updateLearnerSettingsRequestSchema = learnerSettingsSchema.strict()

export type UpdateLearnerSettingsRequest = z.infer<
  typeof updateLearnerSettingsRequestSchema
>
