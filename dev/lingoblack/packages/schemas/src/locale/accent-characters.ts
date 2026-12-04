/**
 * What an English keyboard can't type, in accent bar order (#247). Lowercase, as the Evaluator
 * ignores case. The on-screen keyboard (#147) builds on it, for web and mobile alike.
 */
const ACCENT_CHARACTERS = {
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
  ],
} as const satisfies Record<string, readonly string[]>

/**
 * The accent bar for a BCP 47 tag, by its language subtag, so `es-419` gets Spanish's.
 * Empty for a language without a bar yet.
 */
export function accentCharacters(languageTag: string): readonly string[] {
  const language = languageTag.split("-")[0] ?? ""
  return Object.hasOwn(ACCENT_CHARACTERS, language)
    ? ACCENT_CHARACTERS[language as keyof typeof ACCENT_CHARACTERS]
    : []
}
