import { and, desc, eq, gt, sql } from "drizzle-orm"

import type { Limit } from "../lib/rate-limit"
import type { Database } from "./client"
import { feedback } from "./schema"

type FeedbackRow = typeof feedback.$inferInsert & { createdAt: Date }

export type SaveResult = { saved: true } | { saved: false; retryAfter: number }

/**
 * Saves the note only while the learner's saved notes fit every cap. Counted
 * from `feedback` itself, in the insert, so two notes at once can't both slip by.
 */
export async function saveWithinCaps(
  db: Database,
  row: FeedbackRow,
  caps: readonly Limit[]
): Promise<SaveResult> {
  const now = row.createdAt.getTime()
  const fits = caps.map(
    ({ windowSeconds, max }) =>
      sql`(select count(*) from ${feedback} where ${feedback.userId} = ${row.userId} and ${feedback.createdAt} > ${now - windowSeconds * 1000}) < ${max}`
  )
  const result = await db.run(sql`
    insert into ${feedback} (id, user_id, message, mood, page, course_id, card_id, created_at)
    select ${row.id}, ${row.userId}, ${row.message}, ${row.mood ?? null}, ${row.page},
      ${row.courseId ?? null}, ${row.cardId ?? null}, ${now}
    where ${sql.join(fits, sql` and `)}`)
  if (result.meta.changes > 0) return { saved: true }
  return {
    saved: false,
    retryAfter: await secondsUntilRoom(db, row.userId, caps, now),
  }
}

/** How long until every full cap has room: its oldest note in the window ages out. */
async function secondsUntilRoom(
  db: Database,
  userId: string,
  caps: readonly Limit[],
  now: number
): Promise<number> {
  const longest = Math.max(...caps.map((cap) => cap.windowSeconds))
  const recent = await db
    .select({ createdAt: feedback.createdAt })
    .from(feedback)
    .where(
      and(
        eq(feedback.userId, userId),
        gt(feedback.createdAt, new Date(now - longest * 1000))
      )
    )
    .orderBy(desc(feedback.createdAt))
  const waits = caps.map(({ windowSeconds, max }) => {
    const inWindow = recent.filter(
      (note) => note.createdAt.getTime() > now - windowSeconds * 1000
    )
    // Newest first, so the note at `max - 1` is the one whose ageing out makes room.
    const freesRoom = inWindow[max - 1]
    if (freesRoom === undefined) return 0
    return (freesRoom.createdAt.getTime() + windowSeconds * 1000 - now) / 1000
  })
  return Math.max(1, Math.ceil(Math.max(...waits)))
}
