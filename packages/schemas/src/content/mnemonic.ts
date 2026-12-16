import { z } from "zod"

import { DISPLAY_NAME_MAX_LENGTH } from "../auth/display-name"
import { languageTagSchema } from "../locale/language-tag"
import { idSchema } from "./id"

// Room for a good story, with a ceiling that community posting (#170) can't
// stretch. A story is a handful of short parts, never an essay.
const MAX_STORY_PARTS = 24
const MAX_STORY_PART_LENGTH = 280
/** A picture's alt text, here and on a card's meaning picture. */
export const MAX_ALT_LENGTH = 250

/**
 * A picture LingoBlack ships in one folder of `apps/web/public/`. No other host or folder:
 * the CSP allows only LingoBlack's own (#168; docs/security.md, "Community content").
 */
export function shippedImageSrc(
  folder: "mnemonics" | "meaning-pictures"
): z.ZodString {
  return z
    .string()
    .max(128)
    .regex(
      new RegExp(`^/${folder}/[a-z0-9]+(?:-[a-z0-9]+)*\\.(?:svg|png|webp)$`)
    )
}

/** Like `/mnemonics/gato.svg`. */
export const mnemonicImageSrcSchema = shippedImageSrc("mnemonics")

/**
 * One run of a mnemonic story: data, not markup, so community text is never
 * parsed as HTML. `term` is in the course's `learningLanguage`.
 */
export const mnemonicStoryPartSchema = z.object({
  kind: z.enum(["plain", "term", "keyword"]),
  text: z.string().min(1).max(MAX_STORY_PART_LENGTH),
})

export type MnemonicStoryPart = z.infer<typeof mnemonicStoryPartSchema>

/** A memory hook for one card, written by the community (#50). */
export const mnemonicSchema = z.object({
  mnemonicId: idSchema,
  /**
   * What the story and alt text are written in. Often, but not always, the
   * course's `answerLanguage`.
   */
  contentLocale: languageTagSchema,
  story: z.array(mnemonicStoryPartSchema).nonempty().max(MAX_STORY_PARTS),
  /** Who wrote it. `null` once the author has deleted their account. */
  author: z
    .object({
      displayName: z.string().min(1).max(DISPLAY_NAME_MAX_LENGTH),
    })
    .nullable(),
  /** Learners who found it useful. A card lists its mnemonics by this, highest first. */
  upvotes: z.int().nonnegative(),
  /** Picture for the hook. Optional: a story works without one. */
  image: z
    .object({
      src: mnemonicImageSrcSchema,
      /** Describes the picture, in `contentLocale`. */
      alt: z.string().min(1).max(MAX_ALT_LENGTH),
    })
    .optional(),
})

export type Mnemonic = z.infer<typeof mnemonicSchema>
