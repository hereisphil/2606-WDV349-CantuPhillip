import { useEffect, useEffectEvent, type JSX } from "react"
import { RotateCcw } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { useActiveTime } from "./use-active-time"

const messages = {
  flip: "Show answer",
  enterKey: "Enter",
} as const

/** Enter and Space already act on these when they have focus. */
const interactive =
  "a[href], button, input, textarea, select, summary, [role='button'], [contenteditable='true']"

/** Enter or Space flips the card, unless a control has focus and takes the key itself. */
function useFlipKeys(onFlip: () => void): void {
  const onKeyDown = useEffectEvent((event: KeyboardEvent): void => {
    if (
      (event.key !== "Enter" && event.key !== " ") ||
      event.defaultPrevented ||
      event.isComposing ||
      // A key held down from the last card must not flip this one.
      event.repeat ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      event.shiftKey ||
      (event.target instanceof Element &&
        event.target.closest(interactive) !== null)
    ) {
      return
    }
    event.preventDefault()
    onFlip()
  })

  useEffect(() => {
    const listener = (event: KeyboardEvent): void => onKeyDown(event)
    window.addEventListener("keydown", listener)
    return () => {
      window.removeEventListener("keydown", listener)
    }
  }, [])
}

/**
 * Turns a flip card over once the learner has thought of the answer (#245).
 * Mount one per card (keyed by card id) so the timer starts with it.
 */
export function FlipButton({
  onFlip,
}: {
  onFlip: (elapsedMs: number | null) => void
}): JSX.Element {
  const elapsedMs = useActiveTime()
  const flip = (): void => {
    onFlip(elapsedMs())
  }
  useFlipKeys(flip)

  return (
    <Button
      variant="cta"
      size="touch-xl"
      className="relative gap-2.5 rounded-xl text-base font-semibold"
      aria-keyshortcuts="Enter Space"
      onKeyDown={(event) => {
        // A held key repeats a focused button's click: only the first press counts.
        if ((event.key === "Enter" || event.key === " ") && event.repeat) {
          event.preventDefault()
        }
      }}
      onClick={flip}
    >
      <RotateCcw aria-hidden="true" className="size-5" />
      {messages.flip}
      {/* Shortcut hint only on hover or keyboard focus, and only with a mouse or trackpad, as in the outcome dock. */}
      <kbd
        aria-hidden="true"
        className="pointer-events-none absolute end-3 hidden rounded border border-border bg-muted px-1.5 py-0.5 font-sans text-sm font-medium text-muted-foreground opacity-0 transition-opacity group-hover/button:opacity-100 group-focus-visible/button:opacity-100 motion-reduce:transition-none pointer-fine:block"
      >
        {messages.enterKey}
      </kbd>
    </Button>
  )
}
