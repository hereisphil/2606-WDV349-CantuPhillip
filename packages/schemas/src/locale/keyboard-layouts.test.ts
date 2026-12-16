import { describe, expect, it } from "vitest"

import { accentCharacters } from "./accent-characters"
import { keyboardLayout } from "./keyboard-layouts"

const LANGUAGES = ["el", "ko", "ru", "uk"]

describe("keyboardLayout", () => {
  it.each(LANGUAGES)("lays out %s, each key once and composed", (tag) => {
    const layout = keyboardLayout(tag)
    expect(layout).not.toBeNull()
    const keys = layout?.rows.flat() ?? []
    expect(new Set(keys.map((k) => k.key)).size).toBe(keys.length)
    for (const { key, shift } of keys) {
      expect(Array.from(key)).toHaveLength(1)
      expect(Array.from(shift)).toHaveLength(1)
      expect(key).toBe(key.normalize("NFC"))
    }
  })

  it("gives Russian all 33 letters, and Shift their capitals", () => {
    const keys = keyboardLayout("ru")?.rows.flat() ?? []
    expect(keys).toHaveLength(33)
    expect(keys.find((k) => k.key === "ж")?.shift).toBe("Ж")
    expect(keys.find((k) => k.key === "ё")?.shift).toBe("Ё")
  })

  it("gives Ukrainian і, ї, є and ґ, and no ы", () => {
    const letters = (keyboardLayout("uk")?.rows.flat() ?? []).map((k) => k.key)
    expect(letters).toEqual(expect.arrayContaining(["і", "ї", "є", "ґ"]))
    expect(letters).not.toContain("ы")
  })

  it("leaves ΐ as it is under Shift, having no one-letter capital", () => {
    const keys = keyboardLayout("el")?.rows.flat() ?? []
    expect(keys.find((k) => k.key === "ΐ")?.shift).toBe("ΐ")
    expect(keys.find((k) => k.key === "ς")?.shift).toBe("Σ")
    expect(keys.find((k) => k.key === "ά")?.shift).toBe("Ά")
  })

  it("gives Korean its doubled consonants under Shift, and composes", () => {
    const layout = keyboardLayout("ko-KR")
    expect(layout?.composesHangul).toBe(true)
    expect(layout?.rows[0]?.[0]).toEqual({ key: "ㅂ", shift: "ㅃ" })
    expect(layout?.rows[1]?.[0]).toEqual({ key: "ㅁ", shift: "ㅁ" })
  })

  it.each(["es", "fr", "en", "ja", "", "constructor"])(
    "has no full keyboard for %j",
    (tag) => {
      expect(keyboardLayout(tag)).toBeNull()
    }
  )

  it("never offers both an accent bar and a full keyboard", () => {
    for (const tag of LANGUAGES) {
      expect(accentCharacters(tag)).toEqual([])
    }
  })
})
