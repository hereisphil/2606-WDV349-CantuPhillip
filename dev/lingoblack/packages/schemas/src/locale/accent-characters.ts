/**
 * What an English keyboard can't type, in accent bar order (#247, #147). Lowercase: the bar's
 * Shift gives the capitals strict spelling may need. The on-screen keyboard reads it on web and mobile.
 */
const ACCENT_CHARACTERS = {
  de: ["ä", "ö", "ü", "ß"],
  es: ["á", "é", "í", "ó", "ú", "ü", "ñ", "¿", "¡"],
  fr: [
    "à",
    "â",
    "ç",
    "é",
    "è",
    "ê",
    "ë",
    "î",
    "ï",
    "ô",
    "ù",
    "û",
    "ü",
    "ÿ",
    "œ",
    "«",
    "»",
  ],
  pt: ["ã", "õ", "â", "ê", "ô", "á", "é", "í", "ó", "ú", "à", "ç"],
} as const satisfies Record<string, readonly string[]>

function languageOf(languageTag: string): string {
  return (languageTag.split("-")[0] ?? "").toLowerCase()
}

/**
 * The accent bar for a BCP 47 tag, by its language subtag, so `es-419` gets Spanish's.
 * Empty for a language without a bar yet.
 */
export function accentCharacters(languageTag: string): readonly string[] {
  const language = languageOf(languageTag)
  return Object.hasOwn(ACCENT_CHARACTERS, language)
    ? ACCENT_CHARACTERS[language as keyof typeof ACCENT_CHARACTERS]
    : []
}

// Keys whose characters have no plain letter in them: ¿ is held from ?, « from <.
const HELD_FROM: Readonly<Record<string, string>> = {
  "¿": "?",
  "¡": "!",
  "«": "<",
  "»": ">",
  ß: "s",
  œ: "o",
}

/**
 * The key a character is held down from, as a phone or macOS offers é when e is held:
 * the letter without its accents. `null` for one an English keyboard already types.
 */
export function heldFrom(character: string): string | null {
  const held =
    HELD_FROM[character] ??
    character
      .normalize("NFD")
      .replace(/\p{M}+/gu, "")
      .normalize("NFC")
  return held === character || Array.from(held).length !== 1 ? null : held
}

/**
 * The accent bar's characters by the key they are held from, in bar order: Spanish gives
 * `{ a: ["á"], e: ["é"], u: ["ú", "ü"], n: ["ñ"], "?": ["¿"], "!": ["¡"], … }`.
 */
export function heldCharacters(
  languageTag: string
): Readonly<Record<string, readonly string[]>> {
  const held: Record<string, string[]> = {}
  for (const character of accentCharacters(languageTag)) {
    const key = heldFrom(character)
    if (key !== null) {
      held[key] = [...(held[key] ?? []), character]
    }
  }
  return held
}

/**
 * What a held key offers in a language: Spanish e gives é, and Shift+E gives É.
 * A capital the language can't write as one character (ß as SS) is left out.
 */
export function heldVariants(
  languageTag: string,
  key: string
): readonly string[] {
  const lower = key.toLowerCase()
  const variants = heldCharacters(languageTag)[lower] ?? []
  if (key === lower) return variants
  return variants
    .map((variant) => variant.toUpperCase())
    .filter((variant) => Array.from(variant).length === 1)
}
