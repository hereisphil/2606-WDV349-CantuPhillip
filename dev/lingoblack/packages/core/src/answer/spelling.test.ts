import { describe, expect, it } from "vitest"

import {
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
      { kind: "accent", at: 5, expected: "ó", typed: "o" },
    ])
  })

  it("tells a capital from an accent, and finds both on one letter", () => {
    expect(spellingDifferences("Hund", "hund")).toEqual([
      { kind: "case", at: 0, expected: "H", typed: "h" },
    ])
    expect(kinds("Éclair", "eclair")).toEqual(["accent", "case"])
    expect(kinds("Hund", "hund", false)).toEqual([])
  })

  it("finds punctuation left out or changed", () => {
    expect(spellingDifferences("¿Qué tal?", "Qué tal")).toEqual([
      { kind: "punctuation", at: 0, expected: "¿", typed: "" },
      { kind: "punctuation", at: 8, expected: "?", typed: "" },
    ])
    expect(kinds("arc-en-ciel", "arc en ciel")).toEqual([
      "punctuation",
      "punctuation",
    ])
  })

  it("finds a space left out or added", () => {
    expect(spellingDifferences("a veces", "aveces")).toEqual([
      { kind: "spacing", at: 1, expected: " ", typed: "" },
    ])
    expect(kinds("sobre todo", "sobretodo")).toEqual(["spacing"])
    expect(kinds("sobretodo", "sobre todo")).toEqual(["spacing"])
  })

  it("counts œ, æ and ß spelled out as an accent slip (#288)", () => {
    expect(spellingDifferences("œuf", "oeuf")).toEqual([
      { kind: "accent", at: 0, expected: "œ", typed: "oe" },
    ])
    expect(kinds("Straße", "Strasse")).toEqual(["accent"])
  })

  it("finds wrong letters, with a swap as one slip", () => {
    expect(spellingDifferences("gato", "gaot")).toEqual([
      { kind: "letters", at: 2, expected: "to", typed: "ot" },
    ])
    expect(spellingDifferences("casa", "caza")).toEqual([
      { kind: "letters", at: 2, expected: "s", typed: "z" },
    ])
  })

  it("puts an added letter after the one it doubles", () => {
    expect(spellingDifferences("manzana", "manzanna")).toEqual([
      { kind: "letters", at: 6, expected: "", typed: "n" },
    ])
  })

  it("joins neighbouring slips of one kind, in the answer's order", () => {
    expect(spellingDifferences("¿Qué?", "que")).toEqual([
      { kind: "punctuation", at: 0, expected: "¿", typed: "" },
      { kind: "case", at: 1, expected: "Q", typed: "q" },
      { kind: "accent", at: 3, expected: "é", typed: "e" },
      { kind: "punctuation", at: 4, expected: "?", typed: "" },
    ])
    expect(spellingDifferences("perro", "pxxxo")).toEqual([
      { kind: "letters", at: 1, expected: "err", typed: "xxx" },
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

  it("marks the letter before something added, or the first one", () => {
    expect(marked("casa", "cassa")).toEqual([
      ["ca", []],
      ["s", ["letters"]],
      ["a", []],
    ])
    expect(marked("casa", "xcasa")).toEqual([
      ["c", ["letters"]],
      ["asa", []],
    ])
  })

  it("is one unmarked stretch when nothing differs", () => {
    expect(marked("casa", "casa")).toEqual([["casa", []]])
  })
})
