/**
 * Damerau–Levenshtein (optimal string alignment): a swap of neighbours is one edit, so "teh" is one from
 * "the". Strings compare by code point; pass arrays for other units, such as the Evaluator's `letters`.
 */
export function damerauLevenshtein(
  a: string | readonly string[],
  b: string | readonly string[]
): number {
  const source = typeof a === "string" ? Array.from(a) : a
  const target = typeof b === "string" ? Array.from(b) : b
  if (source.length === 0) return target.length
  if (target.length === 0) return source.length

  // Three rolling rows: two back (for swaps), previous, current.
  let twoBack: number[] = []
  let previous = Array.from({ length: target.length + 1 }, (_, j) => j)
  for (let i = 1; i <= source.length; i += 1) {
    const current = [i]
    for (let j = 1; j <= target.length; j += 1) {
      const cost = source[i - 1] === target[j - 1] ? 0 : 1
      let best = Math.min(
        previous[j] + 1, // delete
        current[j - 1] + 1, // insert
        previous[j - 1] + cost // substitute or match
      )
      if (
        i > 1 &&
        j > 1 &&
        source[i - 1] === target[j - 2] &&
        source[i - 2] === target[j - 1]
      ) {
        best = Math.min(best, twoBack[j - 2] + 1) // swap
      }
      current[j] = best
    }
    twoBack = previous
    previous = current
  }
  return previous[target.length]
}
