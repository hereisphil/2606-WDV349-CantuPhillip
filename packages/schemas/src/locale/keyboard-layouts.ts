/** One key of an on-screen keyboard: what it types, and what it types with Shift. */
export type KeyboardKey = {
  readonly key: string
  readonly shift: string
}

/**
 * A full on-screen keyboard for a language whose alphabet an English keyboard lacks (#147).
 * `script` is the ISO 15924 code; `composesHangul` means jamo are joined into syllables as typed.
 */
export type KeyboardLayout = {
  readonly script: "Cyrl" | "Grek" | "Hang"
  readonly rows: readonly (readonly KeyboardKey[])[]
  readonly composesHangul: boolean
}

/** Rows of a cased alphabet: Shift gives each letter's capital. */
function cased(rows: readonly string[]): readonly (readonly KeyboardKey[])[] {
  return rows.map((row) =>
    Array.from(row.replaceAll(" ", "")).map((key) => {
      // Not the Greek locale's: it drops the accent, as in all capitals, and a capital Ά keeps it.
      const upper = key.toUpperCase()
      // ΐ and ΰ have no one-letter capital; Shift leaves them as they are.
      return { key, shift: Array.from(upper).length === 1 ? upper : key }
    })
  )
}

/** Rows of an uncased alphabet, with what Shift types where it differs. */
function shifted(
  rows: readonly string[],
  withShift: Readonly<Record<string, string>>
): readonly (readonly KeyboardKey[])[] {
  return rows.map((row) =>
    Array.from(row.replaceAll(" ", "")).map((key) => ({
      key,
      shift: withShift[key] ?? key,
    }))
  )
}

// Each as its own country's standard keyboard lays it out, so a learner who later buys one knows it.
const LAYOUTS = {
  // Greek (Greece). The accented vowels, typed with a dead key on a real keyboard, get a row of their own.
  el: {
    script: "Grek",
    composesHangul: false,
    rows: cased([
      "ά έ ή ί ό ύ ώ ϊ ϋ ΐ",
      "ς ε ρ τ υ θ ι ο π",
      "α σ δ φ γ η ξ κ λ",
      "ζ χ ψ ω β ν μ",
    ]),
  },
  // Korean two-set (Dubeolsik): consonants on the left, vowels on the right.
  ko: {
    script: "Hang",
    composesHangul: true,
    rows: shifted(
      [
        "ㅂ ㅈ ㄷ ㄱ ㅅ ㅛ ㅕ ㅑ ㅐ ㅔ",
        "ㅁ ㄴ ㅇ ㄹ ㅎ ㅗ ㅓ ㅏ ㅣ",
        "ㅋ ㅌ ㅊ ㅍ ㅠ ㅜ ㅡ",
      ],
      { ㅂ: "ㅃ", ㅈ: "ㅉ", ㄷ: "ㄸ", ㄱ: "ㄲ", ㅅ: "ㅆ", ㅐ: "ㅒ", ㅔ: "ㅖ" }
    ),
  },
  // Russian ЙЦУКЕН, with ё, which sits left of 1 on a real keyboard, at the end of the last row.
  ru: {
    script: "Cyrl",
    composesHangul: false,
    rows: cased([
      "й ц у к е н г ш щ з х ъ",
      "ф ы в а п р о л д ж э",
      "я ч с м и т ь б ю ё",
    ]),
  },
  // Ukrainian ЙЦУКЕН: і, ї, є and ґ where Russian has ы, ъ, э and ё.
  uk: {
    script: "Cyrl",
    composesHangul: false,
    rows: cased([
      "й ц у к е н г ш щ з х ї",
      "ф і в а п р о л д ж є",
      "я ч с м и т ь б ю ґ",
    ]),
  },
} as const satisfies Record<string, KeyboardLayout>

/**
 * The full on-screen keyboard for a BCP 47 tag, by its language subtag; `null` for a
 * Latin-script language, which gets the accent bar instead (`accentCharacters`).
 */
export function keyboardLayout(languageTag: string): KeyboardLayout | null {
  const language = (languageTag.split("-")[0] ?? "").toLowerCase()
  return Object.hasOwn(LAYOUTS, language)
    ? LAYOUTS[language as keyof typeof LAYOUTS]
    : null
}
