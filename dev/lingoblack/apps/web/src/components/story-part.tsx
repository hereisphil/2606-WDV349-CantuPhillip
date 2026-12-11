import type { JSX } from "react"
import type { MnemonicStoryPart } from "@workspace/schemas/content/mnemonic"

/**
 * One piece of a memory story: plain text, the sound-alike keyword (a highlighter stroke) or the word itself.
 * `hero` is for the black hero surface, which wears the dark theme's highlight in both themes.
 */
export function StoryPart({
  part,
  learningLanguage,
  surface = "page",
}: {
  part: MnemonicStoryPart
  learningLanguage: string
  surface?: "page" | "hero"
}): JSX.Element {
  switch (part.kind) {
    case "term":
      return surface === "hero" ? (
        <strong lang={learningLanguage} className="font-bold">
          {part.text}
        </strong>
      ) : (
        <strong lang={learningLanguage} className="font-semibold text-emphasis">
          {part.text}
        </strong>
      )
    case "keyword":
      return surface === "hero" ? (
        <mark className="rounded-sm bg-cta/20 box-decoration-clone px-1 font-semibold text-cta">
          {part.text}
        </mark>
      ) : (
        // The dark theme's highlight is the token's color at a lower strength, which the token can't carry.
        <mark className="rounded-sm bg-cta/45 box-decoration-clone px-1 font-medium text-foreground dark:bg-cta/15 dark:text-cta">
          {part.text}
        </mark>
      )
    case "plain":
      return <>{part.text}</>
  }
}
