import { normalizeAnswer } from "./normalize"

/** What `sameMeaningTerms` needs from each card of a course. */
export type MeaningCard = {
  readonly cardId: string
  /** The word, in the learning language. */
  readonly term: string
  /** Accepted meanings. The first is the one a term-typed card shows (#247). */
  readonly answers: readonly string[]
}

/**
 * For each card, the other words in the course that its shown meaning also translates to: estar for
 * ser ("to be"), hora for tiempo ("time"). Course order; none for a card no other word shares.
 */
export function sameMeaningTerms(
  cards: readonly MeaningCard[]
): ReadonlyMap<string, readonly string[]> {
  const byMeaning = new Map<string, MeaningCard[]>()
  for (const card of cards) {
    for (const meaning of new Set(
      card.answers.map((answer) => normalizeAnswer(answer))
    )) {
      if (meaning === "") continue
      const list = byMeaning.get(meaning) ?? []
      list.push(card)
      byMeaning.set(meaning, list)
    }
  }

  const result = new Map<string, readonly string[]>()
  for (const card of cards) {
    const shown = normalizeAnswer(card.answers[0] ?? "")
    const own = normalizeAnswer(card.term)
    const terms: string[] = []
    const seen = new Set([own])
    for (const other of byMeaning.get(shown) ?? []) {
      const term = normalizeAnswer(other.term)
      if (other.cardId === card.cardId || seen.has(term)) continue
      seen.add(term)
      terms.push(other.term)
    }
    result.set(card.cardId, terms)
  }
  return result
}
