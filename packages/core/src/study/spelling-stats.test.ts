import { describe, expect, it } from "vitest"
import { summarizeSpelling } from "./spelling-stats"

describe("summarizeSpelling (#147)", () => {
  it("is empty with no checks", () => {
    expect(summarizeSpelling([])).toEqual([])
  })

  it("counts checks, exact ones and each kind of slip, by language", () => {
    expect(
      summarizeSpelling([
        { learningLanguage: "es", errors: [], count: 7 },
        { learningLanguage: "es", errors: ["accent"], count: 2 },
        { learningLanguage: "es", errors: ["accent", "case"], count: 1 },
        { learningLanguage: "fr", errors: ["punctuation"], count: 1 },
      ])
    ).toEqual([
      {
        learningLanguage: "es",
        checked: 10,
        exact: 7,
        slips: { letters: 0, accent: 3, case: 1, punctuation: 0, spacing: 0 },
      },
      {
        learningLanguage: "fr",
        checked: 1,
        exact: 0,
        slips: { letters: 0, accent: 0, case: 0, punctuation: 1, spacing: 0 },
      },
    ])
  })

  it("joins a language's regional courses under its subtag", () => {
    const [spanish] = summarizeSpelling([
      { learningLanguage: "es", errors: [], count: 1 },
      { learningLanguage: "es-419", errors: ["letters"], count: 2 },
    ])
    expect(spanish).toMatchObject({
      learningLanguage: "es",
      checked: 3,
      exact: 1,
    })
    expect(spanish?.slips.letters).toBe(2)
  })

  it("puts the most checked first, then by subtag", () => {
    const languages = summarizeSpelling([
      { learningLanguage: "pt", errors: [], count: 1 },
      { learningLanguage: "fr", errors: [], count: 1 },
      { learningLanguage: "ru", errors: [], count: 4 },
    ]).map((stats) => stats.learningLanguage)
    expect(languages).toEqual(["ru", "fr", "pt"])
  })

  it("counts a kind once per check, and ignores a kind it doesn't know", () => {
    const [stats] = summarizeSpelling([
      {
        learningLanguage: "es",
        errors: ["accent", "accent", "smudge" as "accent"],
        count: 1,
      },
    ])
    expect(stats?.slips.accent).toBe(1)
  })
})
