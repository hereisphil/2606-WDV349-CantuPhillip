// Jamo join into syllables as typed on the on-screen keyboard, as a Korean input method does (#147).
// The arithmetic is Unicode's: https://www.unicode.org/versions/latest/core-spec/chapter-3/#G24646

const FIRST = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ"
const VOWELS = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ"
/** Index 0 is no final consonant. */
const FINAL = " ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ"

const SYLLABLE_BASE = 0xac00
const SYLLABLE_COUNT = 11172

const VOWEL_PAIRS: Readonly<Record<string, string>> = {
  ㅗㅏ: "ㅘ",
  ㅗㅐ: "ㅙ",
  ㅗㅣ: "ㅚ",
  ㅜㅓ: "ㅝ",
  ㅜㅔ: "ㅞ",
  ㅜㅣ: "ㅟ",
  ㅡㅣ: "ㅢ",
}

const FINAL_PAIRS: Readonly<Record<string, string>> = {
  ㄱㅅ: "ㄳ",
  ㄴㅈ: "ㄵ",
  ㄴㅎ: "ㄶ",
  ㄹㄱ: "ㄺ",
  ㄹㅁ: "ㄻ",
  ㄹㅂ: "ㄼ",
  ㄹㅅ: "ㄽ",
  ㄹㅌ: "ㄾ",
  ㄹㅍ: "ㄿ",
  ㄹㅎ: "ㅀ",
  ㅂㅅ: "ㅄ",
}

/** A pair's two halves, for splitting it again: ㅘ → ["ㅗ", "ㅏ"]. */
function halvesOf(
  pairs: Readonly<Record<string, string>>,
  joined: string
): readonly [string, string] | null {
  for (const [halves, pair] of Object.entries(pairs)) {
    if (pair === joined) {
      const [first = "", second = ""] = Array.from(halves)
      return [first, second]
    }
  }
  return null
}

type Syllable = { first: number; vowel: number; final: number }

function syllableOf(character: string): Syllable | null {
  const offset = (character.codePointAt(0) ?? 0) - SYLLABLE_BASE
  if (character.length !== 1 || offset < 0 || offset >= SYLLABLE_COUNT) {
    return null
  }
  return {
    first: Math.floor(offset / (21 * 28)),
    vowel: Math.floor((offset % (21 * 28)) / 28),
    final: offset % 28,
  }
}

function syllable({ first, vowel, final }: Syllable): string {
  return String.fromCodePoint(SYLLABLE_BASE + (first * 21 + vowel) * 28 + final)
}

function isVowel(jamo: string): boolean {
  return jamo.length === 1 && VOWELS.includes(jamo)
}

/**
 * The text before the caret once `jamo` is typed after it, joined into the syllable before it
 * where Korean allows: 하 + ㄴ → 한, 한 + ㅏ → 하나. Anything that is not a jamo is just added.
 */
export function typeJamo(before: string, jamo: string): string {
  const head = before.slice(0, -1)
  const last = before.slice(-1)
  const current = syllableOf(last)

  if (isVowel(jamo)) {
    const vowel = VOWELS.indexOf(jamo)
    if (current === null) {
      const first = FIRST.indexOf(last)
      if (last !== "" && first !== -1) {
        return head + syllable({ first, vowel, final: 0 })
      }
      const pair = VOWEL_PAIRS[last + jamo]
      return pair === undefined ? before + jamo : head + pair
    }
    if (current.final === 0) {
      const pair = VOWEL_PAIRS[(VOWELS[current.vowel] ?? "") + jamo]
      return pair === undefined
        ? before + jamo
        : head + syllable({ ...current, vowel: VOWELS.indexOf(pair) })
    }
    // The final consonant moves on to start the next syllable: 한 + ㅏ → 하나, 읽 + ㅓ → 일거.
    const final = FINAL[current.final] ?? ""
    const halves = halvesOf(FINAL_PAIRS, final)
    const [kept, moved] = halves ?? ["", final]
    return (
      head +
      syllable({ ...current, final: kept === "" ? 0 : FINAL.indexOf(kept) }) +
      syllable({ first: FIRST.indexOf(moved), vowel, final: 0 })
    )
  }

  if (current === null) {
    return before + jamo
  }
  if (current.final === 0) {
    // ㄸ, ㅃ and ㅉ never end a syllable.
    const final = FINAL.indexOf(jamo)
    return final > 0 ? head + syllable({ ...current, final }) : before + jamo
  }
  const pair = FINAL_PAIRS[(FINAL[current.final] ?? "") + jamo]
  return pair === undefined
    ? before + jamo
    : head + syllable({ ...current, final: FINAL.indexOf(pair) })
}

/**
 * The text before the caret once its last jamo is taken back: 한 → 하, 하 → ㅎ, 과 → 고.
 * Anything else loses its last character, as Backspace does.
 */
export function deleteJamo(before: string): string {
  const head = before.slice(0, -1)
  const current = syllableOf(before.slice(-1))
  if (current === null) {
    const last = Array.from(before).at(-1) ?? ""
    const halves = halvesOf(VOWEL_PAIRS, last)
    return before.slice(0, before.length - last.length) + (halves?.[0] ?? "")
  }
  if (current.final !== 0) {
    const halves = halvesOf(FINAL_PAIRS, FINAL[current.final] ?? "")
    const final = halves === null ? 0 : FINAL.indexOf(halves[0])
    return head + syllable({ ...current, final })
  }
  const halves = halvesOf(VOWEL_PAIRS, VOWELS[current.vowel] ?? "")
  return halves === null
    ? head + (FIRST[current.first] ?? "")
    : head + syllable({ ...current, vowel: VOWELS.indexOf(halves[0]) })
}
