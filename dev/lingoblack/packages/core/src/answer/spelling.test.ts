import { describe, expect, it } from "vitest"

import {
  markAdditions,
  markDifferences,
  spellingDifferences,
  strictForm,
  type SpellingDifferenceKind,
} from "./spelling"

const kinds = (
  expected: string,
  typed: string,
  caseMatters = true
): SpellingDifferenceKind[] =>
  spellingDifferences(expected, typed, { caseMatters }).map((d) => d.kind)

describe("strictForm", () => {
  it("removes only what nobody can see", () => {
    expect(strictForm("  a  veces\t")).toBe("a veces")
    expect(strictForm("año")).toBe("año")
    expect(strictForm("¿Qué?")).toBe("¿Qué?")
  })
})

describe("spellingDifferences", () => {
  it("is empty for the answer as written, however it was encoded or spaced", () => {
    expect(spellingDifferences("año", "año")).toEqual([])
    expect(spellingDifferences("a veces", " a  veces ")).toEqual([])
  })

  it("finds a missing accent, where it goes", () => {
    expect(spellingDifferences("canción", "cancion")).toEqual([
      { kind: "accent", at: 5, expected: "ó", typedAt: 5, typed: "o" },
    ])
  })

  it("tells a capital from an accent, and finds both on one letter", () => {
    expect(spellingDifferences("Hund", "hund")).toEqual([
      { kind: "case", at: 0, expected: "H", typedAt: 0, typed: "h" },
    ])
    expect(kinds("Éclair", "eclair")).toEqual(["accent", "case"])
    expect(kinds("Hund", "hund", false)).toEqual([])
  })

  it("finds punctuation left out or changed", () => {
    expect(spellingDifferences("¿Qué tal?", "Qué tal")).toEqual([
      { kind: "punctuation", at: 0, expected: "¿", typedAt: 0, typed: "" },
      { kind: "punctuation", at: 8, expected: "?", typedAt: 7, typed: "" },
    ])
    expect(kinds("arc-en-ciel", "arc en ciel")).toEqual([
      "punctuation",
      "punctuation",
    ])
  })

  it("finds a space left out or added", () => {
    expect(spellingDifferences("a veces", "aveces")).toEqual([
      { kind: "spacing", at: 1, expected: " ", typedAt: 1, typed: "" },
    ])
    expect(kinds("sobre todo", "sobretodo")).toEqual(["spacing"])
    expect(kinds("sobretodo", "sobre todo")).toEqual(["spacing"])
  })

  it("counts œ, æ and ß spelled out as an accent slip (#288)", () => {
    expect(spellingDifferences("œuf", "oeuf")).toEqual([
      { kind: "accent", at: 0, expected: "œ", typedAt: 0, typed: "oe" },
    ])
    expect(kinds("Straße", "Strasse")).toEqual(["accent"])
  })

  it("finds wrong letters, with a swap as one slip", () => {
    expect(spellingDifferences("gato", "gaot")).toEqual([
      { kind: "letters", at: 2, expected: "to", typedAt: 2, typed: "ot" },
    ])
    expect(spellingDifferences("casa", "caza")).toEqual([
      { kind: "letters", at: 2, expected: "s", typedAt: 2, typed: "z" },
    ])
  })

  it("puts an added letter after the one it doubles", () => {
    expect(spellingDifferences("manzana", "manzanna")).toEqual([
      { kind: "letters", at: 6, expected: "", typedAt: 6, typed: "n" },
    ])
  })

  it("joins neighbouring slips of one kind, in the answer's order", () => {
    expect(spellingDifferences("¿Qué?", "que")).toEqual([
      { kind: "punctuation", at: 0, expected: "¿", typedAt: 0, typed: "" },
      { kind: "case", at: 1, expected: "Q", typedAt: 0, typed: "q" },
      { kind: "accent", at: 3, expected: "é", typedAt: 2, typed: "e" },
      { kind: "punctuation", at: 4, expected: "?", typedAt: 3, typed: "" },
    ])
    expect(spellingDifferences("perro", "pxxxo")).toEqual([
      { kind: "letters", at: 1, expected: "err", typedAt: 1, typed: "xxx" },
    ])
  })
})

describe("markDifferences", () => {
  const marked = (
    expected: string,
    typed: string
  ): [string, readonly SpellingDifferenceKind[]][] =>
    markDifferences(expected, spellingDifferences(expected, typed)).map(
      ({ text, kinds }): [string, readonly SpellingDifferenceKind[]] => [
        text,
        kinds,
      ]
    )

  it("marks the stretches of the answer the learner missed", () => {
    expect(marked("¿Canción?", "cancion")).toEqual([
      ["¿", ["punctuation"]],
      ["C", ["case"]],
      ["anci", []],
      ["ó", ["accent"]],
      ["n", []],
      ["?", ["punctuation"]],
    ])
  })

  it("marks nothing for something added, since the answer is right as written", () => {
    expect(marked("gare", "gare.")).toEqual([["gare", []]])
    expect(marked("casa", "cassa")).toEqual([["casa", []]])
  })

  it("is one unmarked stretch when nothing differs", () => {
    expect(marked("casa", "casa")).toEqual([["casa", []]])
  })
})

describe("markAdditions", () => {
  const added = (
    expected: string,
    typed: string
  ): [string, readonly SpellingDifferenceKind[]][] =>
    markAdditions(typed, spellingDifferences(expected, typed)).map(
      ({ text, kinds }): [string, readonly SpellingDifferenceKind[]] => [
        text,
        kinds,
      ]
    )

  it("marks what the learner added, where they typed it", () => {
    expect(added("gare", "gare.")).toEqual([
      ["gare", []],
      [".", ["punctuation"]],
    ])
    expect(added("casa", "xcasa")).toEqual([
      ["x", ["letters"]],
      ["casa", []],
    ])
    expect(added("sobretodo", "sobre todo")).toEqual([
      ["sobre", []],
      [" ", ["spacing"]],
      ["todo", []],
    ])
  })

  it("finds its place after something left out or spelled longer", () => {
    expect(added("¿Qué?", "Qué?!")).toEqual([
      ["Qué?", []],
      ["!", ["punctuation"]],
    ])
    expect(added("œuf", "oeuff")).toEqual([
      ["oeuf", []],
      ["f", ["letters"]],
    ])
  })

  it("leaves slips in the answer itself to markDifferences", () => {
    expect(added("Hund", "hund")).toEqual([["hund", []]])
    expect(added("café", "cafe")).toEqual([["cafe", []]])
  })
})
