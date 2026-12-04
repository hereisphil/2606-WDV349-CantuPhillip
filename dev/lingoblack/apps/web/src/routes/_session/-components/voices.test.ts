import { describe, expect, it } from "vitest"

import { hasVoiceIn } from "./voices"

const voices = [{ lang: "en-US" }, { lang: "es-ES" }, { lang: "fr_FR" }]

describe("hasVoiceIn", () => {
  it("finds a regional voice for a bare language", () => {
    expect(hasVoiceIn(voices, "es")).toBe(true)
  })

  it("finds a voice from another region of the same language", () => {
    expect(hasVoiceIn(voices, "es-419")).toBe(true)
  })

  it("reads Android's underscore tags and ignores case", () => {
    expect(hasVoiceIn(voices, "FR-ca")).toBe(true)
  })

  it("has no voice for a language the browser doesn't speak", () => {
    expect(hasVoiceIn(voices, "ja")).toBe(false)
  })

  it("has no voice when the browser lists none", () => {
    expect(hasVoiceIn([], "es")).toBe(false)
  })

  it("never matches an empty tag", () => {
    expect(hasVoiceIn([{ lang: "" }], "")).toBe(false)
  })
})
