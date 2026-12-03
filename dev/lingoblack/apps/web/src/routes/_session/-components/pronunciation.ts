/**
 * Browser text-to-speech (Web Speech API) until seeded courses ship recorded audio (#112).
 * The voice depends on what the device has installed for `lang`.
 */
export const canPronounce =
  typeof window !== "undefined" && "speechSynthesis" in window

/** Some browsers never fire `start` or `error`, so stop waiting after this. */
const START_TIMEOUT_MS = 3000

/**
 * Speaks `text` in `lang` (BCP 47), cutting off anything playing. Resolves when audio starts, fails or times out,
 * so the UI can show loading. Recorded audio (#112) keeps this contract via `<audio>`'s `playing` event.
 */
export function pronounce(text: string, lang: string): Promise<void> {
  if (!canPronounce) {
    return Promise.resolve()
  }
  return new Promise((resolve) => {
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = lang
    // A touch slower than the default so learners can hear each sound.
    utterance.rate = 0.85
    utterance.addEventListener("start", () => {
      resolve()
    })
    utterance.addEventListener("error", () => {
      resolve()
    })
    window.setTimeout(resolve, START_TIMEOUT_MS)
    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(utterance)
  })
}

/**
 * Plays the term on its own when its card appears (#239). Off switches it off for everyone until
 * the learner's own setting lands with #249.
 */
const PRONOUNCE_ON_APPEAR = true

/**
 * Browsers play sound only after the learner has used the page: a click on the dashboard's "Start"
 * counts, a refresh doesn't. Where the browser can't say, try anyway: a refusal fails quietly.
 */
function mayPlaySound(): boolean {
  return navigator.userActivation?.hasBeenActive ?? true
}

/**
 * Speaks `text` unasked, if allowed, and calls `onPlay` as it starts trying. Returns how to stop it, for when the
 * card changes or the session ends.
 */
export function pronounceUnasked(
  text: string,
  lang: string,
  onPlay?: () => void
): () => void {
  if (!PRONOUNCE_ON_APPEAR || !canPronounce || !mayPlaySound()) {
    return () => {}
  }
  // A tick late, so a card that's gone at once (React's development double mount) never starts.
  const timer = window.setTimeout(() => {
    onPlay?.()
    void pronounce(text, lang)
  }, 0)
  return () => {
    window.clearTimeout(timer)
    window.speechSynthesis.cancel()
  }
}
