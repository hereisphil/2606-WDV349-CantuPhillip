import { describe, expect, it } from "vitest"
import { outcomeChoices } from "../srs/outcome"
import { evaluateChoice } from "./choice"
import { evaluateDictation } from "./listening"
import { DEFAULT_POLICY } from "./policy"

describe("evaluateChoice", () => {
  it("is exact when the learner picked an accepted answer", () => {
    expect(evaluateChoice(["house", "home"], "home")).toEqual({
      verdict: "exact",
      matched: "home",
    })
  })

  it("matches the option as shown, whatever its case or punctuation", () => {
    expect(evaluateChoice("¿Qué tal?", "¿qué tal?")).toMatchObject({
      verdict: "exact",
      matched: "¿Qué tal?",
    })
  })

  it("is never near for an accent or a typo: a pick is not a slip of the keyboard", () => {
    expect(evaluateChoice("año", "ano")).toEqual({ verdict: "wrong" })
    expect(evaluateChoice("manzana", "manzanas")).toEqual({ verdict: "wrong" })
  })

  it("is near when the pick is another word right for the prompt", () => {
    expect(evaluateChoice("ser", "estar", { otherWords: ["estar"] })).toEqual({
      verdict: "near",
      matched: "estar",
      reason: "other-word",
      typos: 0,
      differences: [],
    })
  })

  it("decides when two options are the same by the language's policy", () => {
    expect(
      evaluateChoice("o'clock", "oclock", { language: "en" }).verdict
    ).toBe("exact")
    expect(evaluateChoice("o'clock", "oclock").verdict).toBe("wrong")
  })

  it("is wrong for no pick, and refuses a card with no answers", () => {
    expect(evaluateChoice("casa", "")).toEqual({ verdict: "wrong" })
    expect(() => evaluateChoice([], "casa")).toThrow(RangeError)
  })

  it("gives the dock the same choices as a typed answer", () => {
    expect(outcomeChoices(evaluateChoice("casa", "casa"))).toEqual([
      "got_it",
      "easy",
    ])
    expect(outcomeChoices(evaluateChoice("casa", "perro"))).toEqual(["missed"])
  })
})

describe("evaluateDictation", () => {
  it("checks the word typed in its own language, as a typed answer", () => {
    expect(evaluateDictation("fenêtre", "fenêtre", { language: "fr" })).toEqual(
      { verdict: "exact", matched: "fenêtre" }
    )
    expect(
      evaluateDictation("fenêtre", "fenetre", { language: "fr" })
    ).toMatchObject({ verdict: "near", reason: "accent" })
    expect(
      evaluateDictation("Mädchen", "Maedchen", { language: "de" })
    ).toMatchObject({ verdict: "near", reason: "accent" })
  })

  it("takes a homophone as near: the ear can't tell it from the word", () => {
    expect(
      evaluateDictation("vert", "verre", { homophones: ["verre", "vers"] })
    ).toEqual({
      verdict: "near",
      matched: "verre",
      reason: "other-word",
      typos: 0,
      differences: [],
    })
  })

  it("is wrong for a word further off than a typo", () => {
    expect(evaluateDictation("vert", "vrai", { language: "fr" })).toEqual({
      verdict: "wrong",
    })
  })

  it("takes a policy over the language's", () => {
    expect(
      evaluateDictation("canción", "cancion", {
        language: "es",
        policy: { ...DEFAULT_POLICY, accentMiss: "typo" },
      })
    ).toMatchObject({ reason: "typo", typos: 1 })
  })
})
