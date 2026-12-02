import { describe, expect, it } from "vitest"

import { courseIdOf, learnReturnPath, safeReturnPath } from "./session"

describe("safeReturnPath", () => {
  it("keeps a path on this site", () => {
    expect(safeReturnPath("/dashboard")).toBe("/dashboard")
    expect(safeReturnPath("/study/japanese-kana?mode=learn")).toBe(
      "/study/japanese-kana?mode=learn"
    )
    expect(safeReturnPath("/courses/caf%C3%A9%09x")).toBe(
      "/courses/caf%C3%A9%09x"
    )
  })

  it("refuses anything that isn't a path", () => {
    expect(safeReturnPath(undefined)).toBeUndefined()
    expect(safeReturnPath(42)).toBeUndefined()
    expect(safeReturnPath("")).toBeUndefined()
    expect(safeReturnPath("https://example.com")).toBeUndefined()
    expect(safeReturnPath("dashboard")).toBeUndefined()
  })

  it("refuses another host", () => {
    expect(safeReturnPath("//example.com")).toBeUndefined()
    expect(safeReturnPath("/\\example.com")).toBeUndefined()
  })

  it("refuses control characters, which a URL parser drops", () => {
    for (const char of ["\t", "\n", "\r", "\u0000", "\u001f", "\u007f"]) {
      expect(safeReturnPath(`/${char}/example.com`)).toBeUndefined()
      expect(safeReturnPath(`/dashboard${char}`)).toBeUndefined()
    }
    // What the browser would make of the tab version.
    expect(new URL("/\t/example.com", "https://lingoblack.com").host).toBe(
      "example.com"
    )
  })

  it("refuses the sign-in and sign-up forms, which would loop", () => {
    expect(safeReturnPath("/signin")).toBeUndefined()
    expect(safeReturnPath("/signup?redirect=%2Fdashboard")).toBeUndefined()
    expect(safeReturnPath("/signin-help")).toBe("/signin-help")
  })
})

describe("learnReturnPath", () => {
  it("studies the course in learn mode", () => {
    expect(learnReturnPath("japanese-kana")).toBe(
      "/study/japanese-kana?mode=learn"
    )
  })

  it("encodes the id, so it stays one path segment and reads back", () => {
    for (const courseId of ["a/b", "../x", "a?b#c", "café"]) {
      const path = learnReturnPath(courseId)
      expect(path).toMatch(/^\/study\/[^/?#]+\?mode=learn$/)
      expect(safeReturnPath(path)).toBe(path)
      expect(courseIdOf(path)).toBe(courseId)
    }
  })
})
