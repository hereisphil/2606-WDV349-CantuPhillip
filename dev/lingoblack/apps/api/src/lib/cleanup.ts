import { lt } from "drizzle-orm"

import type { Database } from "../db/client"
import {
  feedback,
  rateLimits,
  requestCounts,
  sessions,
  verifications,
} from "../db/schema"

/**
 * How long a rate-limit row outlives its window's start: the longest window,
 * the daily review budget's (#182), and what the Privacy Policy promises (#170).
 */
export const RATE_LIMIT_ROW_MS = 24 * 60 * 60 * 1000

/** How long a tester's feedback is kept, as the Privacy Policy says (#243). */
export const FEEDBACK_KEEP_MS = 30 * 24 * 60 * 60 * 1000

/**
 * Deletes rows past their use: idle rate-limit counts, expired sessions and
 * verification codes, and feedback older than 30 days. Run daily.
 */
export async function deleteExpiredRows(
  db: Database,
  now: number
): Promise<void> {
  await db.batch([
    db
      .delete(rateLimits)
      .where(lt(rateLimits.lastRequest, now - RATE_LIMIT_ROW_MS)),
    db
      .delete(requestCounts)
      .where(lt(requestCounts.windowStart, now - RATE_LIMIT_ROW_MS)),
    db.delete(sessions).where(lt(sessions.expiresAt, new Date(now))),
    db.delete(verifications).where(lt(verifications.expiresAt, new Date(now))),
    db
      .delete(feedback)
      .where(lt(feedback.createdAt, new Date(now - FEEDBACK_KEEP_MS))),
  ])
}
