import { describe, expect, it } from "vitest"

import { confirmedPath } from "./confirm-email"

describe("confirmedPath", () => {
  it("lands on /email-confirmed, keeping where the learner was going", () => {
    expect(confirmedPath(undefined)).toBe("/email-confirmed")
    expect(confirmedPath("/study/japanese-kana?mode=learn")).toBe(
      "/email-confirmed?redirect=%2Fstudy%2Fjapanese-kana%3Fmode%3Dlearn"
    )
  })
})
