// The mnemonic a learner chose while meeting a word (#241), shown first on later reveals.
// Kept in this browser: a choice is a convenience, and LingoBlack has no API for it yet.

const STORAGE_KEY = "lingoblack.mnemonic-choice"

type Choices = Record<string, string>

function readChoices(): Choices {
  try {
    const stored: unknown = JSON.parse(
      localStorage.getItem(STORAGE_KEY) ?? "{}"
    )
    return typeof stored === "object" &&
      stored !== null &&
      !Array.isArray(stored)
      ? (stored as Choices)
      : {}
  } catch {
    return {}
  }
}

/** The mnemonic id chosen for a card, or `undefined` for the most upvoted. */
export function chosenMnemonic(cardId: string): string | undefined {
  const choice = readChoices()[cardId]
  return typeof choice === "string" ? choice : undefined
}

export function chooseMnemonic(cardId: string, mnemonicId: string): void {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...readChoices(), [cardId]: mnemonicId })
    )
  } catch {
    // Storage can be blocked (private windows, strict settings). The story still shows.
  }
}
