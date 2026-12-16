import { describe, expect, it } from "vitest"

import {
  accentCharacters,
  heldCharacters,
  heldFrom,
  heldVariants,
} from "./accent-characters"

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

  it("gives French its accents, ç, œ and the quotation marks", () => {
    expect(accentCharacters("fr").join("")).toBe("àâçéèêëîïôùûüÿœ«»")
  })

  it("gives German its umlauts and ß", () => {
    expect(accentCharacters("de").join("")).toBe("äöüß")
  })

  it("gives Portuguese its tildes, accents and ç", () => {
    expect(accentCharacters("pt-BR").join("")).toBe("ãõâêôáéíóúàç")
  })

  it.each(["es-419", "es-MX", "fr-CA"])(
    "goes by the language subtag of %s",
    (tag) => {
      expect(accentCharacters(tag)).toEqual(
        accentCharacters(tag.split("-")[0] ?? "")
      )
    }
  )

  it.each(["en", "ja", "ru", "", "constructor", "toString"])(
    "has no bar for %j",
    (tag) => {
      expect(accentCharacters(tag)).toEqual([])
    }
  )

  it("lists each character once, composed, and none an English keyboard types", () => {
    for (const tag of ["de", "es", "fr", "pt"]) {
      const characters = accentCharacters(tag)
      expect(new Set(characters).size).toBe(characters.length)
      for (const character of characters) {
        expect(character).toBe(character.normalize("NFC"))
        expect(Array.from(character)).toHaveLength(1)
        expect(character).not.toMatch(/^[\x20-\x7e]$/u)
      }
    }
  })

  it("finds the key each character is held from", () => {
    expect(heldFrom("é")).toBe("e")
    expect(heldFrom("ü")).toBe("u")
    expect(heldFrom("ß")).toBe("s")
    expect(heldFrom("œ")).toBe("o")
    expect(heldFrom("¿")).toBe("?")
    expect(heldFrom("«")).toBe("<")
    expect(heldFrom("e")).toBeNull()
  })

  it("holds every bar character from a key an English keyboard types", () => {
    for (const tag of ["de", "es", "fr", "pt"]) {
      for (const character of accentCharacters(tag)) {
        expect(heldFrom(character)).toMatch(/^[\x21-\x7e]$/u)
      }
    }
  })

  it("groups a language's characters by the key they are held from, in bar order", () => {
    expect(heldCharacters("es")).toEqual({
      a: ["á"],
      e: ["é"],
      i: ["í"],
      o: ["ó"],
      u: ["ú", "ü"],
      n: ["ñ"],
      "?": ["¿"],
      "!": ["¡"],
    })
    expect(heldCharacters("fr").e).toEqual(["é", "è", "ê", "ë"])
    expect(heldCharacters("fr").o).toEqual(["ô", "œ"])
    expect(heldCharacters("en")).toEqual({})
  })
})

describe("heldVariants", () => {
  it("offers a held key's characters, as capitals under Shift", () => {
    expect(heldVariants("es", "n")).toEqual(["ñ"])
    expect(heldVariants("es", "N")).toEqual(["Ñ"])
    expect(heldVariants("fr", "E")).toEqual(["É", "È", "Ê", "Ë"])
    expect(heldVariants("es", "?")).toEqual(["¿"])
  })

  it("offers nothing for a key without variants, or a capital with no one character", () => {
    expect(heldVariants("es", "k")).toEqual([])
    expect(heldVariants("en", "e")).toEqual([])
    expect(heldVariants("de", "s")).toEqual(["ß"])
    expect(heldVariants("de", "S")).toEqual([])
  })
})
