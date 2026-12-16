import { z } from "zod"

import { languageTagSchema } from "../locale/language-tag"
import { idSchema } from "./id"

/** Longest course title: about two lines on a catalog card. */
export const MAX_COURSE_TITLE_LENGTH = 100

/**
 * Words in one language, explained in another; neither is the `uiLocale`
 * (docs/i18n.md). Never "deck": see .cursor/rules/ui-design.mdc.
 */
export const courseSchema = z.object({
  courseId: idSchema,
  title: z.string().min(1).max(MAX_COURSE_TITLE_LENGTH),
  /** What the course teaches: the language of each card's `term`. */
  learningLanguage: languageTagSchema,
  /** What each card's `answers` and example translation are written in. */
  answerLanguage: languageTagSchema,
})

export type Course = z.infer<typeof courseSchema>
