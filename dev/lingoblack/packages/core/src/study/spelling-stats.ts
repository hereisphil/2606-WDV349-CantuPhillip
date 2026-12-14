import {
  SPELLING_DIFFERENCE_KINDS,
  type SpellingDifferenceKind,
} from "../answer/spelling"

/** Reviews whose spelling was checked alike, counted: from the review log, grouped. */
export type SpellingCheckCount = {
  /** The course's learning language, a BCP 47 tag. */
  readonly learningLanguage: string
  /** Each kind of slip the checks had, once. None when written exactly. */
  readonly errors: readonly SpellingDifferenceKind[]
  readonly count: number
}

/** How a learner spells one language (#147): see packages/core/README.md, "Spelling stats". */
export type SpellingStats = {
  /** The learning language's subtag: `es` for `es` and `es-419` alike. */
  readonly learningLanguage: string
  /** Words typed in the language, recalled, and checked. */
  readonly checked: number
  /** Of those, with no slip the check could see. */
  readonly exact: number
  /** Checks with each kind of slip. A check with two kinds counts in both. */
  readonly slips: Readonly<Record<SpellingDifferenceKind, number>>
}

const noSlips = (): Record<SpellingDifferenceKind, number> => ({
  letters: 0,
  accent: 0,
  case: 0,
  punctuation: 0,
  spacing: 0,
})

/** Spelling by language, most checked first, then by subtag, from counted review log rows. */
export function summarizeSpelling(
  counts: Iterable<SpellingCheckCount>
): SpellingStats[] {
  const byLanguage = new Map<
    string,
    {
      checked: number
      exact: number
      slips: Record<SpellingDifferenceKind, number>
    }
  >()
  for (const { learningLanguage, errors, count } of counts) {
    const subtag =
      learningLanguage.split("-")[0]?.toLowerCase() ?? learningLanguage
    const stats = byLanguage.get(subtag) ?? {
      checked: 0,
      exact: 0,
      slips: noSlips(),
    }
    stats.checked += count
    if (errors.length === 0) stats.exact += count
    for (const kind of new Set(errors)) {
      if (SPELLING_DIFFERENCE_KINDS.includes(kind)) stats.slips[kind] += count
    }
    byLanguage.set(subtag, stats)
  }
  return [...byLanguage]
    .map(([learningLanguage, stats]) => ({ learningLanguage, ...stats }))
    .sort(
      (a, b) =>
        b.checked - a.checked ||
        a.learningLanguage.localeCompare(b.learningLanguage)
    )
}
