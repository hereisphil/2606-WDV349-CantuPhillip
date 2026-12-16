import { z } from "zod"

import { idSchema } from "../content/id"

/** The longest feedback message a tester may send, in characters (#243). */
export const MAX_FEEDBACK_LENGTH = 2_000

/** The longest page path stored with a message. Longer ones are cut, not refused. */
export const MAX_FEEDBACK_PAGE_LENGTH = 512

/** "How's it going?": three faces, or no answer at all. */
export const feedbackMoodSchema = z.enum(["unhappy", "okay", "happy"])

export type FeedbackMood = z.infer<typeof feedbackMoodSchema>

/**
 * `POST /api/feedback`. `page` is the path the tester was on. In a study
 * session, `courseId` and `cardId` name the course and the word on screen.
 */
export const submitFeedbackRequestSchema = z.object({
  message: z.string().trim().min(1).max(MAX_FEEDBACK_LENGTH),
  mood: feedbackMoodSchema.nullable().default(null),
  page: z
    .string()
    .startsWith("/")
    .transform((page) => page.slice(0, MAX_FEEDBACK_PAGE_LENGTH)),
  courseId: idSchema.nullable().default(null),
  cardId: idSchema.nullable().default(null),
})

export type SubmitFeedbackRequest = z.input<typeof submitFeedbackRequestSchema>

/** The answer to `POST /api/feedback`: the saved message's id. */
export const submitFeedbackResponseSchema = z.object({
  id: z.string(),
})

export type SubmitFeedbackResponse = z.infer<
  typeof submitFeedbackResponseSchema
>
