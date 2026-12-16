import {
  DEFAULT_MAXIMUM_INTERVAL,
  dateChrono,
  defaultLearningSteps,
  defaultRelearningSteps,
  defineScheduler,
  schedulerDesiredRetentionMiddleware,
  schedulerFuzzingMiddleware,
  schedulerLearningStepsMiddleware,
  schedulerMaximumIntervalMiddleware,
  schedulerMonotonicIntervalMiddleware,
  schedulerScheduledDaysMiddleware,
  schedulerStatsMiddleware,
} from "ts-fsrs"
import { FSRS7_DEFAULT_WEIGHTS, FSRS7Model } from "ts-fsrs/models/fsrs-7"

/**
 * Target chance of remembering a card when it comes due, unless the learner
 * picks another (#133). Higher means more reviews.
 */
export const DEFAULT_DESIRED_RETENTION = 0.9

/** The lowest and highest desired retention a scheduler accepts. */
export const DESIRED_RETENTION_RANGE = { min: 0.7, max: 0.99 } as const

// One builder: each desired retention creates its own scheduler from it.
const builder = defineScheduler({
  model: FSRS7Model,
  chrono: dateChrono,
}).use(
  schedulerDesiredRetentionMiddleware,
  schedulerFuzzingMiddleware,
  schedulerStatsMiddleware,
  schedulerScheduledDaysMiddleware,
  schedulerLearningStepsMiddleware,
  schedulerMaximumIntervalMiddleware,
  schedulerMonotonicIntervalMiddleware
)

export type Scheduler = ReturnType<typeof builder.create>

function buildScheduler(desiredRetention: number): Scheduler {
  return builder.create({
    config: {
      // FSRS-7 tracks memory in fractions of a day, so same-day reviews count.
      fractionalDays: true,
      weights: FSRS7_DEFAULT_WEIGHTS,
      enableShortTerm: true,
      desiredRetention,
      learningSteps: [...defaultLearningSteps],
      relearningSteps: [...defaultRelearningSteps],
      // FSRS-7 may skip a fixed learning step when memory is already strong.
      allowModelOverride: true,
      // Shifts intervals of 2.5+ days so cards learned together spread out.
      // Seeded by card ID and review count, so it stays deterministic.
      enableFuzz: true,
      maximumInterval: DEFAULT_MAXIMUM_INTERVAL,
    },
  })
}

/**
 * LingoBlack's FSRS-7 scheduler: `DefaultScheduler({ enableFuzz: true })` built
 * synchronously so a reducer never awaits. scheduler.test.ts checks they match.
 */
export const scheduler: Scheduler = buildScheduler(DEFAULT_DESIRED_RETENTION)

const schedulers = new Map<number, Scheduler>([
  [DEFAULT_DESIRED_RETENTION, scheduler],
])

/**
 * The scheduler for a desired retention, built once per value. Throws outside
 * `DESIRED_RETENTION_RANGE`, where FSRS intervals stop making sense.
 */
export function schedulerFor(desiredRetention: number): Scheduler {
  const { min, max } = DESIRED_RETENTION_RANGE
  if (
    !Number.isFinite(desiredRetention) ||
    desiredRetention < min ||
    desiredRetention > max
  ) {
    throw new RangeError(
      `Expected a desired retention from ${min} to ${max}, got ${desiredRetention}`
    )
  }
  let found = schedulers.get(desiredRetention)
  if (found === undefined) {
    found = buildScheduler(desiredRetention)
    schedulers.set(desiredRetention, found)
  }
  return found
}
