import {
  updateLearnerSettingsRequestSchema,
  type LearnerSettings,
} from "@workspace/schemas/api/settings"
import { Hono } from "hono"

import { database } from "../db/client"
import { readSettings, saveSettings } from "../db/settings"
import type { AppEnv } from "../env"
import { limitReads, limitRequests } from "../lib/rate-limit"
import { validate } from "../lib/validate"
import { requireViewer, viewerId } from "../lib/viewer"

/** Mounted at `/api/settings`. The viewer's Learning Settings (#249). */
export const settingsRoutes = new Hono<AppEnv>()

settingsRoutes.use(requireViewer)

/**
 * The page saves on every change, so a learner trying each choice sends a few
 * at once. An address allows a classroom of them behind one network.
 */
export const SETTINGS_LIMITS = {
  perLearner: { windowSeconds: 60, max: 30 },
  perAddress: { windowSeconds: 60, max: 600 },
}

settingsRoutes.get("/", limitReads, async (c) => {
  const body: LearnerSettings = await readSettings(
    database(c.env.DB),
    viewerId(c)
  )
  return c.json(body)
})

// Both settings at once, from the page's choices only (the schema refuses others).
settingsRoutes.put(
  "/",
  limitRequests("settings", SETTINGS_LIMITS),
  validate("json", updateLearnerSettingsRequestSchema),
  async (c) => {
    const settings = c.req.valid("json")
    await saveSettings(database(c.env.DB), viewerId(c), settings, new Date())
    const body: LearnerSettings = settings
    return c.json(body)
  }
)
