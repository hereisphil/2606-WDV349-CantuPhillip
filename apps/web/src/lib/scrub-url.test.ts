import { describe, expect, it } from "vitest"

import { scrubCapturedUrl } from "./scrub-url"

describe("scrubCapturedUrl", () => {
  it("keeps only utm_* parameters", () => {
    expect(
      scrubCapturedUrl(
        "https://lingoblack.com/signup?invite=SECRET&utm_source=reddit&utm_medium=social&welcome=true"
      )
    ).toBe("https://lingoblack.com/signup?utm_source=reddit&utm_medium=social")
  })

  it("drops an invite code with no other params", () => {
    expect(
      scrubCapturedUrl(
        "https://lingoblack.com/courses/french-starter?invite=SECRET"
      )
    ).toBe("https://lingoblack.com/courses/french-starter")
  })

  it("leaves a clean path alone", () => {
    expect(scrubCapturedUrl("https://lingoblack.com/courses")).toBe(
      "https://lingoblack.com/courses"
    )
  })

  it("scrubs a relative URL the same way", () => {
    expect(scrubCapturedUrl("/signup?invite=SECRET&utm_campaign=beta")).toBe(
      "https://lingoblack.com/signup?utm_campaign=beta"
    )
  })
})
