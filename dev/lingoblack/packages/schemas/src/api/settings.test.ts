import { describe, expect, it } from "vitest"

import {
  DEFAULT_LEARNER_SETTINGS,
  learnerSettingsSchema,
  NEW_WORDS_PER_DAY_CHOICES,
  updateLearnerSettingsRequestSchema,
} from "./settings"

describe("updateLearnerSettingsRequestSchema", () => {
  it.each(NEW_WORDS_PER_DAY_CHOICES)("accepts %i new words a day", (n) => {
    expect(
      updateLearnerSettingsRequestSchema.parse({
        newWordsPerDay: n,
        autoPlay: false,
      })
    ).toEqual({ newWordsPerDay: n, autoPlay: false })
  })

  it.each([0, 1, 7, 12, 25, 100, -5, 10.5, "10", null])(
    "refuses %s new words a day",
    (newWordsPerDay) => {
      expect(
        updateLearnerSettingsRequestSchema.safeParse({
          newWordsPerDay,
          autoPlay: true,
        }).success
      ).toBe(false)
    }
  )

  it.each(["true", 1, null, undefined])("refuses autoPlay %s", (autoPlay) => {
    expect(
      updateLearnerSettingsRequestSchema.safeParse({
        newWordsPerDay: 10,
        autoPlay,
      }).success
    ).toBe(false)
  })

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
  it("is 10 new words a day with words playing on their own", () => {
    expect(learnerSettingsSchema.parse(DEFAULT_LEARNER_SETTINGS)).toEqual({
      newWordsPerDay: 10,
      autoPlay: true,
    })
  })
})
