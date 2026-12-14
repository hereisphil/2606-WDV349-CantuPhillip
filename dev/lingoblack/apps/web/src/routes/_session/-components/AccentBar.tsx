import type { JSX } from "react"
import { Button } from "@workspace/ui/components/button"
import { accentCharacters } from "@workspace/schemas/locale/accent-characters"
import { useFormatters } from "@/lib/formatters"

const messages = {
  group: "Accented letters",
  withMark: "{letter} with {mark}",
  // Combining marks, as `normalize("NFD")` splits them off a letter.
  marks: {
    "̀": "grave accent",
    "́": "acute accent",
    "̂": "circumflex",
    "̃": "tilde",
    "̈": "diaeresis",
    "̧": "cedilla",
  },
  // Characters that are not a letter plus a mark.
  symbols: {
    œ: "o e ligature",
    ß: "sharp s",
    "¿": "inverted question mark",
    "¡": "inverted exclamation mark",
    "«": "opening quotation mark",
    "»": "closing quotation mark",
  },
} as const

type AccentBarProps = {
  /** BCP 47 tag of what the learner types. Renders nothing for a language without a bar. */
  language: string
  /** Called with one character. The caller puts it at the caret and keeps focus in its field. */
  onInsert: (character: string) => void
}

/**
 * Keys for the letters an English keyboard can't type, under the answer field (#247). The first
 * slice of the on-screen keyboard (#147). A tap leaves focus, and the phone's keyboard, in the field.
 */
export function AccentBar({
  language,
  onInsert,
}: AccentBarProps): JSX.Element | null {
  const { format } = useFormatters()
  const characters = accentCharacters(language)
  if (characters.length === 0) {
    return null
  }

  function nameOf(character: string): string {
    if (Object.hasOwn(messages.symbols, character)) {
      return messages.symbols[character as keyof typeof messages.symbols]
    }
    const [letter = character, mark = ""] = Array.from(
      character.normalize("NFD")
    )
    return Object.hasOwn(messages.marks, mark)
      ? format(messages.withMark, {
          letter,
          mark: messages.marks[mark as keyof typeof messages.marks],
        })
      : character
  }

  return (
    <div
      role="group"
      aria-label={messages.group}
      className="flex flex-wrap gap-1"
    >
      {characters.map((character) => (
        <Button
          key={character}
          type="button"
          variant="outline"
          size="icon-touch"
          // Named in the UI language; the key itself shows the letter in the learning language.
          aria-label={nameOf(character)}
          // Without this a click or tap would move focus here and close the phone's keyboard.
          onMouseDown={(event) => {
            event.preventDefault()
          }}
          onClick={() => {
            onInsert(character)
          }}
          className="text-lg font-normal"
        >
          <span lang={language} aria-hidden="true">
            {character}
          </span>
        </Button>
      ))}
    </div>
  )
}
