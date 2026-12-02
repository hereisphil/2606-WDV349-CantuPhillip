import { describe, expect, it } from "vitest"

import { MAX_ID_LENGTH, idSchema } from "./id"

describe("idSchema", () => {
  it.each(["japanese-kana", "es-gato", "mn-es-gato-1", "course_2", "v1.2"])(
    "accepts the slug %s",
    (id) => {
      expect(idSchema.parse(id)).toBe(id)
    }
  )

  it.each([
    ["a parent path", "../etc"],
    ["a path segment of dots", ".."],
    ["a dot alone", "."],
    ["a slash", "spanish/core"],
    ["a backslash", "spanish\\core"],
    ["a percent escape", "spanish%2Fcore"],
    ["capitals", "Spanish"],
    ["a space", "spanish core"],
    ["a letter outside ASCII", "café"],
    ["a control character", "es\tgato"],
    ["nothing", ""],
  ])("refuses %s", (_name, id) => {
    expect(idSchema.safeParse(id).success).toBe(false)
  })

  it("caps the length", () => {
    expect(idSchema.safeParse("a".repeat(MAX_ID_LENGTH)).success).toBe(true)
    expect(idSchema.safeParse("a".repeat(MAX_ID_LENGTH + 1)).success).toBe(
      false
    )
  })
})
