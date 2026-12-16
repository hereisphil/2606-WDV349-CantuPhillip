import {
  DEFAULT_LEARNER_SETTINGS,
  learnerSettingsSchema,
  type LearnerSettings,
} from "@workspace/schemas/api/settings"
import { eq } from "drizzle-orm"

import type { Database } from "./client"
import { learnerSettings } from "./schema"

/** The learner's Learning Settings (#249), or the defaults if they never saved any. */
export async function readSettings(
  db: Database,
  userId: string
): Promise<LearnerSettings> {
  const [row] = await db
    .select({
      newWordsPerDay: learnerSettings.newWordsPerDay,
      autoPlay: learnerSettings.autoPlay,
      classroomMode: learnerSettings.classroomMode,
      gradingMode: learnerSettings.gradingMode,
      desiredRetention: learnerSettings.desiredRetention,
      showFsrsNames: learnerSettings.showFsrsNames,
      strictSpelling: learnerSettings.strictSpelling,
    })
    .from(learnerSettings)
    .where(eq(learnerSettings.userId, userId))
    .limit(1)
  // The table's CHECK holds the same choices, so this never throws on a saved row.
  return row === undefined
    ? DEFAULT_LEARNER_SETTINGS
    : learnerSettingsSchema.parse(row)
}

/** Saves every setting. Saving the same ones again changes nothing but the time. */
export async function saveSettings(
  db: Database,
  userId: string,
  settings: LearnerSettings,
  now: Date
): Promise<void> {
  await db
    .insert(learnerSettings)
    .values({ userId, ...settings, updatedAt: now })
    .onConflictDoUpdate({
      target: learnerSettings.userId,
      set: { ...settings, updatedAt: now },
    })
}
