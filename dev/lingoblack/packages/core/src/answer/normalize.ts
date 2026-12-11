/**
 * Ignores case, spacing and punctuation. Punctuation becomes a space, so
 * "arc-en-ciel" matches "arc en ciel" exactly.
 */
export function normalizeAnswer(value: string): string {
  return value
    .normalize("NFC")
    .toLowerCase()
    .replace(/\p{P}+/gu, " ")
    .replace(/\s+/gu, " ")
    .trim()
}

// Letters Unicode never splits into a letter and an accent, spelled out the way a keyboard
// without them types them: "oeuf" for "œuf", "strasse" for "straße" (#288, core README).
const spelledOut: Readonly<Record<string, string>> = {
  œ: "oe",
  Œ: "OE",
  æ: "ae",
  Æ: "AE",
  ß: "ss",
  ẞ: "SS",
}

/** Accents removed, one character per letter as written: "año" → "ano", "œuf" stays "œuf". */
export function removeAccents(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{M}+/gu, "")
    .normalize("NFC")
}

/**
 * `normalizeAnswer` with accents removed and œ, æ and ß spelled out: "año" → "ano", "œuf" → "oeuf".
 * An answer that only matches in this form is close, not exact.
 */
export function stripAccents(value: string): string {
  return removeAccents(value).replace(
    /[œŒæÆßẞ]/gu,
    (letter) => spelledOut[letter] ?? letter
  )
}
