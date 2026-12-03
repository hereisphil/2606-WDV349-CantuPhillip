import {
  submitFeedbackRequestSchema,
  type SubmitFeedbackResponse,
} from "@workspace/schemas/api/feedback"
import { Hono } from "hono"

import { database } from "../db/client"
import { feedback } from "../db/schema"
import type { AppEnv } from "../env"
import { validate } from "../lib/validate"
import { requireViewer, viewerId } from "../lib/viewer"

/** Mounted at `/api/feedback`. Beta testers' notes (#243). */
export const feedbackRoutes = new Hono<AppEnv>()

// Only a signed-in tester can write, so every note says who sent it.
feedbackRoutes.use(requireViewer)

// Saves one note with the page and, in a session, the course and word.
feedbackRoutes.post(
  "/",
  validate("json", submitFeedbackRequestSchema),
  async (c) => {
    const note = c.req.valid("json")
    const id = crypto.randomUUID()
    await database(c.env.DB)
      .insert(feedback)
      .values({ id, userId: viewerId(c), ...note, createdAt: new Date() })

    const body: SubmitFeedbackResponse = { id }
    return c.json(body, 201)
  }
)
