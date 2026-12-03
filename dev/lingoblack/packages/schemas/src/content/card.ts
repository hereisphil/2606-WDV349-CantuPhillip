import { z } from "zod"

import { idSchema } from "./id"
import { mnemonicSchema } from "./mnemonic"

/** Grammar fields are stable codes; the UI maps them to labels in the UI locale. */
export const partOfSpeechSchema = z.enum([
  "noun",
  "verb",
  "adjective",
  "adverb",
  "phrase",
])

export type PartOfSpeech = z.infer<typeof partOfSpeechSchema>

export const grammaticalGenderSchema = z.enum([
  "masculine",
  "feminine",
  "neuter",
])

export type GrammaticalGender = z.infer<typeof grammaticalGenderSchema>

/**
 * Longest text on a card. A term or answer is a word or short phrase, an
 * example one sentence. Bounded so one card can't fill a session (#185).
 */
export const CARD_TEXT_LIMITS = {
  term: 100,
  answer: 100,
  answers: 10,
  phonetic: 100,
  example: 300,
}

/**
 * One word to learn: what the course teaches, never how well a learner knows
 * it. That is `CardProgress` (`@workspace/schemas/srs/progress`).
 */
export const cardSchema = z.object({
  cardId: idSchema,
  /** The word or phrase being learned, in the course's `learningLanguage`. */
  term: z.string().min(1).max(CARD_TEXT_LIMITS.term),
  partOfSpeech: partOfSpeechSchema,
  /** Only for languages and words that have one. */
  gender: grammaticalGenderSchema.optional(),
  /**
   * Accepted meanings in the course's `answerLanguage`; any one counts. The
   * first is shown on reveal. Same field as core's `SessionCard`.
   */
  answers: z
    .array(z.string().min(1).max(CARD_TEXT_LIMITS.answer))
    .nonempty()
    .max(CARD_TEXT_LIMITS.answers),
  /** IPA, or a romanization for non-Latin scripts. Shown on reveal. */
  phonetic: z.string().min(1).max(CARD_TEXT_LIMITS.phonetic),
  /** A sentence using the term, and what it means. Shown on reveal. */
  example: z.object({
    /** In the course's `learningLanguage`. */
    text: z.string().min(1).max(CARD_TEXT_LIMITS.example),
    /** In the course's `answerLanguage`. */
    translation: z.string().min(1).max(CARD_TEXT_LIMITS.example),
  }),
  /**
   * Shown on reveal, most upvoted first; the learner can cycle through the
   * rest. Empty or missing when the card has none yet.
   */
  mnemonics: z.array(mnemonicSchema).optional(),
})

export type Card = z.infer<typeof cardSchema>
