import type { JSX } from "react"

const messages = {
  enterKey: "Enter",
} as const

/**
 * A button's shortcut key, shown on hover or keyboard focus and only with a mouse or trackpad.
 * Absolutely placed so the label never shifts: the button needs `relative`.
 */
export function ShortcutHint({
  shortcut,
}: {
  /** The key: a digit, or a letter like P. Left out, the key is Enter. */
  shortcut?: string | undefined
}): JSX.Element {
  return (
    <kbd
      aria-hidden="true"
      className="pointer-events-none absolute end-3 hidden rounded border border-border bg-muted px-1.5 py-0.5 font-sans text-sm font-medium text-muted-foreground opacity-0 transition-opacity group-hover/button:opacity-100 group-focus-visible/button:opacity-100 motion-reduce:transition-none pointer-fine:block"
    >
      {shortcut ?? messages.enterKey}
    </kbd>
  )
}
