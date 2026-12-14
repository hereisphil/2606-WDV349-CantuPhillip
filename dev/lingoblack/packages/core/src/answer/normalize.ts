import { DEFAULT_POLICY, type AnswerPolicy } from "./policy"

/**
 * Ignores case, spacing, punctuation, full- or half-width forms, invisible characters, and accents where the
 * policy does. Punctuation becomes a space ("arc-en-ciel" is "arc en ciel"), unless the policy drops it outright.
 */
export function normalizeAnswer(
  value: string,
  policy: AnswerPolicy = DEFAULT_POLICY
): string {
  let text = value
    // NFKC folds full-width "ｃａｆé" and half-width "ｶ" into "café" and "カ".
    .normalize("NFKC")
    .toLowerCase()
    .normalize("NFC")
    // Soft hyphens, zero-width spaces and joiners, direction marks; Arabic tatweel.
    .replace(/[\p{Cf}ـ]/gu, "")
  if (policy.accentMiss === "ignored") text = removeAccents(text)
  for (const mark of policy.ignoredPunctuation) {
    text = text.split(mark).join("")
  }
  text = text.replace(/\p{P}+/gu, " ")
  return policy.spaces === "ignored"
    ? text.replace(/\s+/gu, "")
    : text.replace(/\s+/gu, " ").trim()
}

/** Scripts whose combining marks are vowels and other parts of the letter, not accents: नमस्ते without them is another word. */
const LETTER_MARKS =
  /[\p{Script=Devanagari}\p{Script=Bengali}\p{Script=Gurmukhi}\p{Script=Gujarati}\p{Script=Oriya}\p{Script=Tamil}\p{Script=Telugu}\p{Script=Kannada}\p{Script=Malayalam}\p{Script=Sinhala}\p{Script=Thai}\p{Script=Lao}\p{Script=Tibetan}\p{Script=Myanmar}\p{Script=Khmer}]/u

/**
 * Accents removed, one character per letter as written: "año" → "ano", "œuf" stays "œuf". What counts as an
 * accent, and the vowel signs that don't: "Answer policy" in packages/core/README.md.
 */
export function removeAccents(value: string): string {
  return value
    .normalize("NFD")
    .replace(/(\P{M})(\p{M}+)/gu, (cluster: string, base: string) =>
      LETTER_MARKS.test(base) ? cluster : base
    )
    .normalize("NFC")
}

// Letters Unicode never splits into a letter and an accent, as a keyboard without them types them:
// "oeuf" for "œuf", "strasse" for "straße" (#288), "lodz" for "łódź" (#135, core README).
const SPELLED_OUT: Readonly<Record<string, string>> = {
  œ: "oe",
  Œ: "OE",
  æ: "ae",
  Æ: "AE",
  ß: "ss",
  ẞ: "SS",
  ø: "o",
  Ø: "O",
  ł: "l",
  Ł: "L",
  đ: "d",
  Đ: "D",
  ı: "i",
}
const SPELLED_OUT_LETTERS = new RegExp(
  `[${Object.keys(SPELLED_OUT).join("")}]`,
  "gu"
)

/**
 * `removeAccents`, then œ, æ and ß spelled out and ø, ł, đ and ı as plain letters: "año" → "ano", "œuf" →
 * "oeuf". An answer that only matches in this form is close, not exact.
 */
export function stripAccents(value: string): string {
  return removeAccents(value).replace(
    SPELLED_OUT_LETTERS,
    (letter) => SPELLED_OUT[letter] ?? letter
  )
}

/**
 * Every accent-free way to type a normalized answer: `stripAccents`, plus the policy's `spelledOut` letters
 * spelled out: "mädchen" is "madchen" and "maedchen" in German.
 */
export function plainForms(
  normalized: string,
  policy: AnswerPolicy = DEFAULT_POLICY
): readonly string[] {
  const forms = [stripAccents(normalized)]
  const keys = Object.keys(policy.spelledOut)
  if (keys.some((letter) => normalized.includes(letter))) {
    let spelled = normalized
    for (const letter of keys) {
      spelled = spelled.split(letter).join(policy.spelledOut[letter])
    }
    forms.push(stripAccents(spelled))
  }
  return forms
}

const graphemes =
  typeof Intl !== "undefined" && "Segmenter" in Intl
    ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
    : undefined

const HANGUL_SYLLABLE = /^[가-힣]$/u

/**
 * What the Evaluator counts and edits: graphemes ("é" is one), a Hangul syllable as its jamo (사과 is 4, so
 * 사가 is one typo). Code points where `Intl.Segmenter` is missing.
 */
export function letters(value: string): readonly string[] {
  const units =
    graphemes === undefined
      ? Array.from(value)
      : Array.from(graphemes.segment(value), (part) => part.segment)
  return units.flatMap((unit) =>
    HANGUL_SYLLABLE.test(unit) ? Array.from(unit.normalize("NFD")) : [unit]
  )
}
