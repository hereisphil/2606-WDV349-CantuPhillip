import { describe, expect, it } from "vitest"
import type { CatalogCourse } from "@workspace/schemas/api/catalog"
import type { DashboardCourse } from "./dashboard-metrics"
import { nextCourse } from "./dashboard-model"

const finished: DashboardCourse = {
  courseId: "spanish-starter",
  title: "Spanish Starter",
  learningLanguage: "es",
  dueCount: 0,
  newAvailable: 0,
  masteredCount: 80,
  learningCount: 48,
  unseenCount: 0,
  trickyCount: 0,
  lastReviewedAt: "2026-12-09T12:00:00.000Z",
  nextReviewAt: "2026-12-11T12:00:00.000Z",
}

function listed(
  courseId: string,
  learningLanguage: string,
  details: Partial<CatalogCourse> = {}
): CatalogCourse {
  return {
    courseId,
    title: courseId,
    learningLanguage,
    answerLanguage: "en",
    description: "Words.",
    wordCount: 100,
    added: false,
    follows: null,
    ...details,
  }
}

const starter = listed("spanish-starter", "es", { added: true })

describe("nextCourse", () => {
  it("suggests the course that follows the finished one", () => {
    const catalog = [
      starter,
      listed("spanish-a-food", "es"),
      listed("spanish-b-travel", "es", { follows: "spanish-starter" }),
    ]

    expect(nextCourse(finished, catalog)).toEqual({
      kind: "course",
      course: catalog[2],
    })
  })

  it("falls back to the first other course in the language, by catalog order", () => {
    const catalog = [
      listed("french-starter", "fr", { follows: "spanish-starter" }),
      listed("spanish-a-food", "es"),
      starter,
      listed("spanish-b-travel", "es"),
    ]

    expect(nextCourse(finished, catalog)).toEqual({
      kind: "course",
      course: catalog[1],
    })
  })

  it("never suggests a course already on the dashboard", () => {
    const catalog = [
      starter,
      listed("spanish-food", "es", {
        added: true,
        follows: "spanish-starter",
      }),
    ]

    expect(nextCourse(finished, catalog)).toEqual({
      kind: "language",
      language: "es",
    })
  })

  it("offers every course when the language has nothing else", () => {
    expect(
      nextCourse(finished, [starter, listed("french-starter", "fr")])
    ).toEqual({ kind: "catalog" })
    expect(nextCourse(finished, [])).toEqual({ kind: "catalog" })
  })

  it("guesses the language while the catalog loads", () => {
    expect(nextCourse(finished, undefined)).toEqual({
      kind: "language",
      language: "es",
    })
  })
})
