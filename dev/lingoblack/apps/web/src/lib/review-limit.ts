import type { ReviewBudget } from "@workspace/schemas/srs/review"
import { localDateKey } from "./dates"
import type { Formatters } from "./formatters"

/**
 * The dashboard shows the reviews left from here down (#231). The API allows
 * 1,000 a day, far above the daily goal, so most learners never see it.
 */
export const REVIEWS_LEFT_SHOWN_FROM = 100

export type ReviewLimit =
  | { status: "open" }
  | { status: "close"; remaining: number }
  /** `opensAt`: `null` when the API didn't say. */
  | { status: "reached"; opensAt: Date | null }

/** Where a learner stands against the day's review budget at `now`. */
export function reviewLimit(budget: ReviewBudget, now: Date): ReviewLimit {
  const resetsAt = budget.resetsAt === null ? null : new Date(budget.resetsAt)
  // Read before the reset and not refetched since: the budget is whole again.
  if (resetsAt !== null && resetsAt <= now) return { status: "open" }
  if (budget.remaining === 0) return { status: "reached", opensAt: resetsAt }
  if (budget.remaining <= REVIEWS_LEFT_SHOWN_FROM) {
    return { status: "close", remaining: budget.remaining }
  }
  return { status: "open" }
}

/** Studying opens again within a day: later today, or tomorrow, where the learner is. */
export function opensOn(opensAt: Date, now: Date): "today" | "tomorrow" {
  return localDateKey(opensAt) === localDateKey(now) ? "today" : "tomorrow"
}

/** Shared by the dashboard and the study page, so both say it the same way. */
export const reviewLimitMessages = {
  opensAgain: {
    today: "Studying opens again today at {time}.",
    tomorrow: "Studying opens again tomorrow at {time}.",
    unknown: "Studying opens again within a day.",
  },
} as const

/** "Studying opens again today at 3:42 PM." */
export function opensAgainMessage(
  opensAt: Date | null,
  now: Date,
  { clock, format }: Pick<Formatters, "clock" | "format">
): string {
  const { opensAgain } = reviewLimitMessages
  if (opensAt === null) return opensAgain.unknown
  return format(opensAgain[opensOn(opensAt, now)], { time: clock(opensAt) })
}
