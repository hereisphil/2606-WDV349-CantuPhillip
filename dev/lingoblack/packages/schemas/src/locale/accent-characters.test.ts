import { describe, expect, it } from "vitest"

import { accentCharacters } from "./accent-characters"

describe("accentCharacters", () => {
  it("gives Spanish its accents, ñ and the opening marks", () => {
    expect(accentCharacters("es")).toEqual([
      "á",
      "é",
      "í",
      "ó",
      "ú",
      "ü",
      "ñ",
      "¿",
      "¡",
    ])
  })

  it("gives French its accents, ç and œ", () => {
    expect(accentCharacters("fr").join("")).toBe("àâçéèêëîïôùûüÿœ")
  })

  it.each(["es-419", "es-MX", "fr-CA"])(
    "goes by the language subtag of %s",
    (tag) => {
      expect(accentCharacters(tag)).toEqual(
        accentCharacters(tag.split("-")[0] ?? "")
      )
    }
  )

  it.each(["en", "ja", "", "constructor", "toString"])(
    "has no bar for %j",
    (tag) => {
      expect(accentCharacters(tag)).toEqual([])
    }
  )

  it("lists each character once, composed, and none an English keyboard types", () => {
    for (const tag of ["es", "fr"]) {
      const characters = accentCharacters(tag)
      expect(new Set(characters).size).toBe(characters.length)
      for (const character of characters) {
        expect(character).toBe(character.normalize("NFC"))
        expect(Array.from(character)).toHaveLength(1)
        expect(character).not.toMatch(/^[\x20-\x7e]$/u)
      }
    }
  })
})
