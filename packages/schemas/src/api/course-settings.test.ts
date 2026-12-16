import { describe, expect, it } from "vitest"

import {
  changedCourseSettings,
  NO_COURSE_SETTINGS,
  updateCourseSettingsRequestSchema,
  withCourseSettings,
} from "./course-settings"
import { DEFAULT_LEARNER_SETTINGS, type LearnerSettings } from "./settings"

const learner: LearnerSettings = {
  ...DEFAULT_LEARNER_SETTINGS,
  newWordsPerDay: 20,
  autoPlay: false,
  desiredRetention: 0.95,
  gradingMode: "full",
}

describe("withCourseSettings", () => {
  it("keeps the learner's settings when the course changes none", () => {
    expect(withCourseSettings(learner, NO_COURSE_SETTINGS)).toEqual(learner)
  })

  it("lays each changed setting over the learner's", () => {
    expect(
      withCourseSettings(learner, {
        newWordsPerDay: 5,
        autoPlay: true,
        desiredRetention: 0.85,
      })
    ).toEqual({
      ...learner,
      newWordsPerDay: 5,
      autoPlay: true,
      desiredRetention: 0.85,
    })
  })

  it("keeps a false override, never reading it as unset", () => {
    const playing = { ...learner, autoPlay: true }
    expect(
      withCourseSettings(playing, { ...NO_COURSE_SETTINGS, autoPlay: false })
        .autoPlay
    ).toBe(false)
  })

  it("never touches a setting a course can't change", () => {
    const merged = withCourseSettings(learner, {
      newWordsPerDay: 10,
      autoPlay: null,
      desiredRetention: null,
    })
    expect(merged.gradingMode).toBe("full")
    expect(merged.classroomMode).toBe(learner.classroomMode)
  })
})

describe("changedCourseSettings", () => {
  it("counts the settings that are not null", () => {
    expect(changedCourseSettings(NO_COURSE_SETTINGS)).toBe(0)
    expect(
      changedCourseSettings({ ...NO_COURSE_SETTINGS, autoPlay: false })
    ).toBe(1)
    expect(
      changedCourseSettings({
        newWordsPerDay: 5,
        autoPlay: true,
        desiredRetention: 0.9,
      })
    ).toBe(3)
  })
})

describe("updateCourseSettingsRequestSchema", () => {
  it.each([
    ["nothing changed", NO_COURSE_SETTINGS],
    [
      "every setting",
      { newWordsPerDay: 5, autoPlay: false, desiredRetention: 0.95 },
    ],
    ["one setting", { ...NO_COURSE_SETTINGS, newWordsPerDay: 20 }],
  ])("accepts %s", (_, body) => {
    expect(updateCourseSettingsRequestSchema.parse(body)).toEqual(body)
  })

  it.each([
    [
      "a number the page does not offer",
      { ...NO_COURSE_SETTINGS, newWordsPerDay: 12 },
    ],
    [
      "a retention the page does not offer",
      { ...NO_COURSE_SETTINGS, desiredRetention: 0.8 },
    ],
    ["autoPlay as text", { ...NO_COURSE_SETTINGS, autoPlay: "on" }],
    ["a missing setting", { newWordsPerDay: null, autoPlay: null }],
    [
      "a setting a course can't change",
      { ...NO_COURSE_SETTINGS, gradingMode: "simple" },
    ],
  ])("refuses %s", (_, body) => {
    expect(updateCourseSettingsRequestSchema.safeParse(body).success).toBe(
      false
    )
  })
})
