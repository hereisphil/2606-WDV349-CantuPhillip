import {
  submitFeedbackRequestSchema,
  type SubmitFeedbackResponse,
} from "@workspace/schemas/api/feedback"
import { Hono } from "hono"

import { database } from "../db/client"
import { feedback } from "../db/schema"
import type { AppEnv } from "../env"
import { consume, learnerKey, limitRequests, refusal } from "../lib/rate-limit"
import { validate } from "../lib/validate"
import { requireViewer, viewerId } from "../lib/viewer"

/** Mounted at `/api/feedback`. Beta testers' notes (#243). */
export const feedbackRoutes = new Hono<AppEnv>()

// Only a signed-in tester can write, so every note says who sent it.
feedbackRoutes.use(requireViewer)

/** A double click or a quick second thought, never a script. */
export const FEEDBACK_LIMITS = {
  perLearner: { windowSeconds: 60, max: 5 },
  perAddress: { windowSeconds: 60, max: 300 },
}

feedbackRoutes.use(limitRequests("feedback", FEEDBACK_LIMITS))

/**
 * Notes one learner may send in a day, like the review budget (#182). A busy
 * tester sends a few; 20 keeps one account from filling the table.
 */
export const FEEDBACK_BUDGET = { windowSeconds: 24 * 60 * 60, max: 20 }

// Saves one note with the page and, in a session, the course and word.
feedbackRoutes.post(
  "/",
  validate("json", submitFeedbackRequestSchema),
  async (c) => {
    const db = database(c.env.DB)
    const userId = viewerId(c)
    const now = new Date()
    // Spent only by a note the schema accepted, so a refused one costs nothing.
    const budget = await consume(
      db,
      learnerKey("feedback-daily", userId),
      FEEDBACK_BUDGET,
      now.getTime()
    )
    const refused = refusal(c, [budget])
    if (refused !== null) return refused

    const id = crypto.randomUUID()
    await db
      .insert(feedback)
      .values({ id, userId, ...c.req.valid("json"), createdAt: now })

    const body: SubmitFeedbackResponse = { id }
    return c.json(body, 201)
  }
)
