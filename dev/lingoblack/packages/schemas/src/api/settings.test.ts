import { describe, expect, it } from "vitest"

import {
  DEFAULT_LEARNER_SETTINGS,
  learnerSettingsSchema,
  updateLearnerSettingsRequestSchema,
} from "./settings"

describe("updateLearnerSettingsRequestSchema", () => {
  it.each([5, 10, 15, 20])("accepts %i new words a day", (n) => {
    expect(
      updateLearnerSettingsRequestSchema.parse({
        newWordsPerDay: n,
        autoPlay: false,
        classroomMode: false,
      })
    ).toEqual({ newWordsPerDay: n, autoPlay: false, classroomMode: false })
  })

  it.each([0, 1, 7, 12, 25, 100, -5, 10.5, "10", null])(
    "refuses %s new words a day",
    (newWordsPerDay) => {
      expect(
        updateLearnerSettingsRequestSchema.safeParse({
          newWordsPerDay,
          autoPlay: true,
          classroomMode: false,
        }).success
      ).toBe(false)
    }
  )

  it.each(["true", 1, null, undefined])("refuses autoPlay %s", (autoPlay) => {
    expect(
      updateLearnerSettingsRequestSchema.safeParse({
        newWordsPerDay: 10,
        autoPlay,
        classroomMode: false,
      }).success
    ).toBe(false)
  })

  it.each(["true", 1, null, undefined])(
    "refuses classroomMode %s (#134)",
    (classroomMode) => {
      expect(
        updateLearnerSettingsRequestSchema.safeParse({
          newWordsPerDay: 10,
          autoPlay: true,
          classroomMode,
        }).success
      ).toBe(false)
    }
  )

  it("refuses a body with only one setting", () => {
    expect(
      updateLearnerSettingsRequestSchema.safeParse({ newWordsPerDay: 5 })
        .success
    ).toBe(false)
  })

  it("refuses a key it does not know", () => {
    expect(
      updateLearnerSettingsRequestSchema.safeParse({
        ...DEFAULT_LEARNER_SETTINGS,
        dailyGoal: 100,
      }).success
    ).toBe(false)
  })
})

describe("DEFAULT_LEARNER_SETTINGS", () => {
  it("is 10 new words a day with words playing on their own, Classroom mode off", () => {
    expect(learnerSettingsSchema.parse(DEFAULT_LEARNER_SETTINGS)).toEqual({
      newWordsPerDay: 10,
      autoPlay: true,
      classroomMode: false,
    })
  })
})
