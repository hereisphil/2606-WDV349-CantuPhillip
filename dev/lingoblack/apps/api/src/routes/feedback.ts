import {
  submitFeedbackRequestSchema,
  type SubmitFeedbackResponse,
} from "@workspace/schemas/api/feedback"
import { Hono } from "hono"

import { database } from "../db/client"
import { saveWithinCaps } from "../db/feedback"
import type { AppEnv } from "../env"
import { FEEDBACK_KEEP_MS } from "../lib/cleanup"
import { limitRequests, refusal } from "../lib/rate-limit"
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

const DAY_SECONDS = 24 * 60 * 60

/**
 * Notes one learner may send: 5 a day and 20 in 30 days (owner, 2026-12-03).
 * Counted from the notes kept, so no window may outlast `FEEDBACK_KEEP_MS`.
 */
export const FEEDBACK_CAPS = {
  perDay: { windowSeconds: DAY_SECONDS, max: 5 },
  perMonth: { windowSeconds: FEEDBACK_KEEP_MS / 1000, max: 20 },
}

// Saves one note with the page and, in a session, the course and word.
feedbackRoutes.post(
  "/",
  validate("json", submitFeedbackRequestSchema),
  async (c) => {
    const id = crypto.randomUUID()
    // A note the schema refused never got here, so it costs nothing.
    const result = await saveWithinCaps(
      database(c.env.DB),
      {
        id,
        userId: viewerId(c),
        ...c.req.valid("json"),
        createdAt: new Date(),
      },
      [FEEDBACK_CAPS.perDay, FEEDBACK_CAPS.perMonth]
    )
    if (!result.saved) {
      const refused = refusal(c, [
        { allowed: false, retryAfter: result.retryAfter },
      ])
      if (refused !== null) return refused
    }

    const body: SubmitFeedbackResponse = { id }
    return c.json(body, 201)
  }
)
