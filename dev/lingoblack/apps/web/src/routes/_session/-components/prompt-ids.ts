/**
 * The card's question and term, which the answer field reads as its
 * description (`aria-describedby`). One card shows at a time, so fixed ids hold.
 */
export const promptIds = {
  instruction: "card-instruction",
  term: "card-term",
} as const
