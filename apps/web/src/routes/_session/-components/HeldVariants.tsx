import type { JSX } from "react"
import { Button } from "@workspace/ui/components/button"

/** What to do with the variants: shown beside them, and announced as they open. */
export const heldVariantsHint = "Press a number to choose. Esc closes."

type HeldVariantsProps = {
  /** BCP 47 tag of the variants, so each is read in its language. */
  language: string
  variants: readonly string[]
  onChoose: (variant: string) => void
}

/**
 * The letters a held key offers on a desktop keyboard (#147), as press and hold does on a Mac:
 * hold e for é, then press its number or click it.
 */
export function HeldVariants({
  language,
  variants,
  onChoose,
}: HeldVariantsProps): JSX.Element {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <div className="flex gap-1">
        {variants.map((variant, index) => (
          <Button
            key={variant}
            type="button"
            variant="outline"
            size="icon-touch"
            onMouseDown={(event) => {
              event.preventDefault()
            }}
            onClick={() => {
              onChoose(variant)
            }}
            className="relative text-lg font-normal"
          >
            <span lang={language}>{variant}</span>
            <kbd
              aria-hidden="true"
              className="inset-e-1 absolute top-0 font-sans text-sm leading-tight text-muted-foreground"
            >
              {index + 1}
            </kbd>
          </Button>
        ))}
      </div>
      {/* Read out by the answer form's status line, which is on the page before this opens. */}
      <p aria-hidden="true" className="text-sm text-muted-foreground">
        {heldVariantsHint}
      </p>
    </div>
  )
}
