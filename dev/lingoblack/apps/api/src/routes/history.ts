import {
  historyWindows,
  localDate,
  summarizeHistory,
} from "@workspace/core/study/history"
import { summarizeSpelling } from "@workspace/core/study/spelling-stats"
import {
  historyQuerySchema,
  type StudyHistoryData,
} from "@workspace/schemas/api/history"
import { Hono } from "hono"

import { database } from "../db/client"
import {
  cardsSeenSince,
  firstSightingsSince,
  recallCountsSince,
  spellingCountsSince,
  studyQuarterHours,
} from "../db/reviews"
import type { AppEnv } from "../env"
import { validate } from "../lib/validate"
import { limitReads } from "../lib/rate-limit"
import { requireViewer, viewerId } from "../lib/viewer"
import { reviewBudget } from "./reviews"

/** Mounted at `/api/history`. */
export const historyRoutes = new Hono<AppEnv>()

// Every route here is one learner's data, so each needs a session.
historyRoutes.use(requireViewer)
historyRoutes.use(limitReads)

historyRoutes.get("/", validate("query", historyQuerySchema), async (c) => {
  const db = database(c.env.DB)
  const now = new Date()
  const userId = viewerId(c)
  const { timeZone } = c.req.valid("query")

  // Each is bounded by cards and quarter hours, not by how often a learner
  // repeats a card (#182). Days of study reads one row per quarter hour studied.
  const since = historyWindows(now)
  const [seen, firstSightings, recalls, quarterHours, budget, spelling] =
    await Promise.all([
      cardsSeenSince(db, userId, since.seen),
      firstSightingsSince(db, userId, since.firstSightings),
      recallCountsSince(db, userId, since.recalls),
      studyQuarterHours(db, userId),
      reviewBudget(db, userId, now),
      // Over the same 30 days as memory (#147).
      spellingCountsSince(db, userId, since.recalls),
    ])

  const body: StudyHistoryData = {
    ...summarizeHistory({
      seen,
      firstSightings,
      recalls,
      studyDates: quarterHours.map((instant) => localDate(instant, timeZone)),
      now,
      timeZone,
    }),
    reviewBudget: budget,
    spelling: summarizeSpelling(spelling),
  }
  return c.json(body)
})
