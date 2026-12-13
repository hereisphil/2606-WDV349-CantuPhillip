import { canPronounce } from "@/lib/pronunciation"

/**
 * Which languages the browser can speak (#246). A listening card is offered
 * only with a voice for its language, so a missing voice never makes a silent card.
 */

/** Chrome lists its voices a moment after load; Safari and Firefox at once. Past this, take what is there. */
const VOICES_TIMEOUT_MS = 1000

/** The language subtag, lowercase: "es" for "es-419", "es-ES" or Android's "es_ES". */
function languageOf(tag: string): string {
  return (tag.toLowerCase().split(/[-_]/)[0] ?? "").trim()
}

/** Whether any of `voices` speaks `lang` (BCP 47). A regional voice speaks its language. */
export function hasVoiceIn(
  voices: readonly Pick<SpeechSynthesisVoice, "lang">[],
  lang: string
): boolean {
  const wanted = languageOf(lang)
  return (
    wanted !== "" && voices.some((voice) => languageOf(voice.lang) === wanted)
  )
}

/** The browser's voices, or none where speech is missing or only partly there. */
function voices(): readonly SpeechSynthesisVoice[] {
  if (!canPronounce) return []
  try {
    return window.speechSynthesis.getVoices()
  } catch {
    return []
  }
}

/** Whether this browser has a voice for `lang` now. Call after {@link voicesReady}. */
export function hasVoiceFor(lang: string): boolean {
  return hasVoiceIn(voices(), lang)
}

/** Resolves once the browser has listed its voices, or after a second. Never rejects. */
export function voicesReady(): Promise<void> {
  const synth = canPronounce ? window.speechSynthesis : null
  if (
    synth === null ||
    typeof synth.addEventListener !== "function" ||
    voices().length > 0
  ) {
    return Promise.resolve()
  }
  return new Promise((resolve) => {
    const done = (): void => {
      window.clearTimeout(timer)
      synth.removeEventListener("voiceschanged", done)
      resolve()
    }
    const timer = window.setTimeout(done, VOICES_TIMEOUT_MS)
    synth.addEventListener("voiceschanged", done)
  })
}
