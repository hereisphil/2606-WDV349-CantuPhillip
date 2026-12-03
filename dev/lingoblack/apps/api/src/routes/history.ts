import {
  HISTORY_DAYS,
  localDate,
  retentionStart,
  summarizeHistory,
} from "@workspace/core/study/history"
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
  studyQuarterHours,
} from "../db/reviews"
import type { AppEnv } from "../env"
import { validate } from "../lib/validate"
import { limitReads } from "../lib/rate-limit"
import { requireViewer, viewerId } from "../lib/viewer"

/** Mounted at `/api/history`. */
export const historyRoutes = new Hono<AppEnv>()

// Every route here is one learner's data, so each needs a session.
historyRoutes.use(requireViewer)
historyRoutes.use(limitReads)

const DAY_MS = 24 * 60 * 60 * 1000
// A day to spare for the widest time-zone offsets: the week fits in 8 days,
// and a local month in 33.
const WEEK_MS = (HISTORY_DAYS + 1) * DAY_MS
const MONTH_MS = 33 * DAY_MS

// The viewer's study history: the week, days of study, retention, new words.
historyRoutes.get("/", validate("query", historyQuerySchema), async (c) => {
  const db = database(c.env.DB)
  const now = new Date()
  const userId = viewerId(c)
  const { timeZone } = c.req.valid("query")

  // Each is bounded by cards and quarter hours, not by how often a learner
  // repeats a card (#182). Days of study reads one row per quarter hour studied.
  const [seen, firstSightings, recalls, quarterHours] = await Promise.all([
    cardsSeenSince(db, userId, new Date(now.getTime() - WEEK_MS)),
    firstSightingsSince(db, userId, new Date(now.getTime() - MONTH_MS)),
    recallCountsSince(db, userId, retentionStart(now)),
    studyQuarterHours(db, userId),
  ])

  const body: StudyHistoryData = summarizeHistory({
    seen,
    firstSightings,
    recalls,
    studyDates: quarterHours.map((instant) => localDate(instant, timeZone)),
    now,
    timeZone,
  })
  return c.json(body)
})
