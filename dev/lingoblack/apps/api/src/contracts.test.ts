import {
  applyOutcome,
  DEFAULT_GRADING,
  type GradingMode,
  type ReviewOutcome,
} from "@workspace/core/srs/outcome"
import { createProgress, type CardProgress } from "@workspace/core/srs/progress"
import {
  DAILY_NEW_CARD_LIMIT,
  type CourseProgressSummary,
  type StudyMode,
} from "@workspace/core/study/course-progress"
import type { Exercise } from "@workspace/core/study/exercise"
import type { SessionReview } from "@workspace/core/study/session-reducer"
import type { SpellingCheck } from "@workspace/core/answer/evaluate"
import { SPELLING_DIFFERENCE_KINDS } from "@workspace/core/answer/spelling"
import type { StudyHistory } from "@workspace/core/study/history"
import type { SpellingStats } from "@workspace/core/study/spelling-stats"
import type { CourseSummary } from "@workspace/schemas/api/courses"
import type { StudyHistoryData } from "@workspace/schemas/api/history"
import {
  DEFAULT_LEARNER_SETTINGS,
  DESIRED_RETENTION_CHOICES,
  type GradingModeData,
} from "@workspace/schemas/api/settings"
import type { StudyModeData } from "@workspace/schemas/api/study"
import type { Course } from "@workspace/schemas/content/course"
import {
  cardProgressSchema,
  type CardProgressData,
} from "@workspace/schemas/srs/progress"
import {
  reviewSubmissionSchema,
  type ExerciseData,
  type ReviewOutcomeData,
  type ReviewSubmission,
  spellingCheckSchema,
  spellingErrorSchema,
  type SpellingCheckData,
} from "@workspace/schemas/srs/review"
import { describe, expect, expectTypeOf, it } from "vitest"

/**
 * The HTTP contracts (@workspace/schemas) must agree with @workspace/core.
 * Type checks run in `bun run typecheck`; the rest in `bun run test`.
 */
describe("schemas match @workspace/core", () => {
  it("has the same review outcomes", () => {
    expectTypeOf<ReviewOutcomeData>().toEqualTypeOf<ReviewOutcome>()
  })

  it("has the same exercises", () => {
    expectTypeOf<ExerciseData>().toEqualTypeOf<Exercise>()
  })

  it("has the same progress fields", () => {
    expectTypeOf<Readonly<CardProgressData>>().toEqualTypeOf<CardProgress>()
  })

  it("has the same study modes", () => {
    expectTypeOf<StudyModeData>().toEqualTypeOf<StudyMode>()
  })

  it("has the same course progress counts", () => {
    // A course summary is a course plus exactly what core counts.
    expectTypeOf<
      Readonly<Omit<CourseSummary, keyof Course>>
    >().toEqualTypeOf<CourseProgressSummary>()
  })

  it("has the same study history", () => {
    // Each fits the other: the same fields, whatever is marked readonly. The route adds
    // the review budget (#231) and spelling (#147), which summarizeSpelling counts.
    type Summarized = Omit<StudyHistoryData, "reviewBudget" | "spelling">
    expectTypeOf<StudyHistory>().toExtend<Summarized>()
    expectTypeOf<Summarized>().toExtend<StudyHistory>()
  })

  it("has the same spelling stats (#147)", () => {
    type Sent = StudyHistoryData["spelling"][number]
    expectTypeOf<SpellingStats>().toExtend<Sent>()
    expectTypeOf<Sent>().toExtend<SpellingStats>()
  })

  it("has the same new words a day for a learner who never chose one", () => {
    expect(DEFAULT_LEARNER_SETTINGS.newWordsPerDay).toBe(DAILY_NEW_CARD_LIMIT)
  })

  it("has the same grading modes (#133)", () => {
    expectTypeOf<GradingModeData>().toEqualTypeOf<GradingMode>()
  })

  it("has the same grading for a learner who never chose any (#133)", () => {
    expect({
      mode: DEFAULT_LEARNER_SETTINGS.gradingMode,
      desiredRetention: DEFAULT_LEARNER_SETTINGS.desiredRetention,
    }).toEqual(DEFAULT_GRADING)
  })

  it.each(DESIRED_RETENTION_CHOICES)(
    "schedules at a desired retention of %d",
    (desiredRetention) => {
      const now = new Date("2026-11-14T20:00:00.000Z")
      const fresh = createProgress("es-gato", now)
      expect(() =>
        applyOutcome(fresh, "got_it", now, { desiredRetention })
      ).not.toThrow()
    }
  )

  it("accepts the progress core creates and schedules", () => {
    const now = new Date("2026-11-14T20:00:00.000Z")
    const fresh = createProgress("es-gato", now)
    const reviewed = applyOutcome(fresh, "got_it", now).progress

    expect(cardProgressSchema.parse(fresh)).toEqual(fresh)
    expect(cardProgressSchema.parse(reviewed)).toEqual(reviewed)
  })

  it("can build a review submission from a session review", () => {
    // What the web app will send for each review the session reducer records.
    // The app adds the id; the reducer stays pure and makes nothing random.
    const toSubmission = (review: SessionReview): ReviewSubmission => ({
      reviewId: "0b7e2a52-6c1f-4d0e-9a57-3f8a1c2d4e5f",
      cardId: review.cardId,
      outcome: review.outcome,
      exercise: review.exercise,
      reviewedAt: review.reviewedAt,
      durationMs: review.durationMs,
      spelling: review.spelling,
    })
    const now = new Date("2026-11-14T20:00:00.000Z")
    const { log } = applyOutcome(createProgress("es-gato", now), "tough", now)

    const submission = toSubmission({
      ...log,
      durationMs: 4_000,
      exercise: "listening-flip",
      spelling: null,
    })

    expect(reviewSubmissionSchema.parse(submission)).toEqual({
      reviewId: "0b7e2a52-6c1f-4d0e-9a57-3f8a1c2d4e5f",
      cardId: "es-gato",
      outcome: "tough",
      exercise: "listening-flip",
      reviewedAt: "2026-11-14T20:00:00.000Z",
      durationMs: 4_000,
      spelling: null,
    })
  })

  it("holds the spelling slip kinds to core's (#147)", () => {
    expect(spellingErrorSchema.options).toEqual([...SPELLING_DIFFERENCE_KINDS])
    const check: SpellingCheck = { strict: true, errors: ["accent"] }
    const data: SpellingCheckData = check
    expect(spellingCheckSchema.parse(data)).toEqual(check)
  })
})
