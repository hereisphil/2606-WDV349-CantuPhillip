import {
  changedCourseSettings,
  courseSettingsSchema,
  NO_COURSE_SETTINGS,
  type CourseSettings,
} from "@workspace/schemas/api/course-settings"
import { and, eq } from "drizzle-orm"

import type { Database } from "./client"
import { courseSettings } from "./schema"

const columns = {
  newWordsPerDay: courseSettings.newWordsPerDay,
  autoPlay: courseSettings.autoPlay,
  desiredRetention: courseSettings.desiredRetention,
}

/** What the learner changed for one course (#315), or nothing. */
export async function readCourseSettings(
  db: Database,
  userId: string,
  courseId: string
): Promise<CourseSettings> {
  const [row] = await db
    .select(columns)
    .from(courseSettings)
    .where(
      and(
        eq(courseSettings.userId, userId),
        eq(courseSettings.courseId, courseId)
      )
    )
    .limit(1)
  // The table's CHECKs hold the same choices, so this never throws on a saved row.
  return row === undefined
    ? NO_COURSE_SETTINGS
    : courseSettingsSchema.parse(row)
}

/**
 * Saves every setting for the course. With none changed the row goes, so only
 * a course that differs from Learning Settings has one.
 */
export async function saveCourseSettings(
  db: Database,
  userId: string,
  courseId: string,
  settings: CourseSettings,
  now: Date
): Promise<void> {
  if (changedCourseSettings(settings) === 0) {
    await db
      .delete(courseSettings)
      .where(
        and(
          eq(courseSettings.userId, userId),
          eq(courseSettings.courseId, courseId)
        )
      )
    return
  }
  await db
    .insert(courseSettings)
    .values({ userId, courseId, ...settings, updatedAt: now })
    .onConflictDoUpdate({
      target: [courseSettings.userId, courseSettings.courseId],
      set: { ...settings, updatedAt: now },
    })
}
