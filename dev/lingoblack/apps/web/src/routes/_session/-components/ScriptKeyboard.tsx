import type { JSX, ReactNode } from "react"
import { ArrowBigUp, Delete } from "lucide-react"
import type { KeyboardLayout } from "@workspace/schemas/locale/keyboard-layouts"
import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { keyPress } from "./key-press"

const messages = {
  shift: "Shift",
  space: "Space",
  backspace: "Delete",
} as const

type ScriptKeyboardProps = {
  id: string
  /** Names the keyboard for screen readers: "Russian keyboard". */
  label: string
  layout: KeyboardLayout
  /** BCP 47 tag of what the keys type, so each key is read in its language. */
  language: string
  /** Shift is on: the keys show and type what Shift gives. */
  shifted: boolean
  onKey: (text: string) => void
  onBackspace: () => void
  onShift: () => void
}

/**
 * A full keyboard for an alphabet an English keyboard lacks (#147): Greek, Korean, Russian or
 * Ukrainian. Each key is named by its letter, read in its language; the field keeps focus.
 */
export function ScriptKeyboard({
  id,
  label,
  layout,
  language,
  shifted,
  onKey,
  onBackspace,
  onShift,
}: ScriptKeyboardProps): JSX.Element {
  return (
    <div
      id={id}
      role="group"
      aria-label={label}
      // A phone's screen edge to edge, so 12 keys stay 24px wide at 320px (<main>'s 1rem padding).
      className="flex flex-col gap-1 rounded-lg bg-muted p-1.5 max-sm:mx-[calc(50%-50cqw-1rem)] max-sm:rounded-none max-sm:p-0.5"
    >
      {layout.rows.map((row, index) => (
        <div key={index} className="flex justify-center gap-1 max-sm:gap-0.5">
          {row.map((key) => {
            const text = shifted ? key.shift : key.key
            return (
              <Key key={key.key} onPress={() => onKey(text)}>
                <span lang={language}>{text}</span>
              </Key>
            )
          })}
        </div>
      ))}
      <div className="flex justify-center gap-1 max-sm:gap-0.5">
        <Key wide onPress={onShift} pressed={shifted} label={messages.shift}>
          <ArrowBigUp
            aria-hidden="true"
            className={cn("size-5", shifted && "fill-current")}
          />
        </Key>
        <Key grow onPress={() => onKey(" ")} label={messages.space}>
          <span aria-hidden="true" className="text-sm">
            {messages.space}
          </span>
        </Key>
        <Key wide onPress={onBackspace} label={messages.backspace}>
          <Delete aria-hidden="true" className="size-5" />
        </Key>
      </div>
    </div>
  )
}

function Key({
  children,
  onPress,
  label,
  pressed,
  wide = false,
  grow = false,
}: {
  children: ReactNode
  onPress: () => void
  /** For a key whose face is an icon or a word in the interface language. */
  label?: string
  pressed?: boolean
  wide?: boolean
  grow?: boolean
}): JSX.Element {
  return (
    <Button
      type="button"
      variant="outline"
      size="touch"
      aria-label={label}
      aria-pressed={pressed}
      {...keyPress(onPress)}
      className={cn(
        // A phone's keys are as narrow as 12 to a row; a desktop's stop at a comfortable size.
        "h-11 min-w-0 flex-1 bg-card px-0 text-lg font-normal sm:max-w-12",
        wide && "flex-[1.5] sm:max-w-20",
        grow && "flex-[5] sm:max-w-64",
        pressed === true && "border-primary bg-sidebar-accent"
      )}
    >
      {children}
    </Button>
  )
}
