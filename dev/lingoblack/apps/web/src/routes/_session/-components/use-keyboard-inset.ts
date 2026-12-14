import { useSyncExternalStore } from "react"

/** Less than this is the browser's own bars coming and going, not a keyboard. */
const KEYBOARD_MIN_PX = 120

/**
 * How much of the page a phone's keyboard covers, in CSS pixels, from the visual viewport:
 * 0 with no keyboard, on a desktop, or while zoomed in, when the viewport shrinks for another reason.
 */
export function useKeyboardInset(): number {
  return useSyncExternalStore(subscribe, keyboardInset, () => 0)
}

function subscribe(onChange: () => void): () => void {
  const viewport = window.visualViewport
  if (viewport === null) return () => {}
  viewport.addEventListener("resize", onChange)
  viewport.addEventListener("scroll", onChange)
  return () => {
    viewport.removeEventListener("resize", onChange)
    viewport.removeEventListener("scroll", onChange)
  }
}

function keyboardInset(): number {
  const viewport = window.visualViewport
  if (viewport === null || viewport.scale > 1) return 0
  const covered = window.innerHeight - viewport.height - viewport.offsetTop
  return covered >= KEYBOARD_MIN_PX ? Math.round(covered) : 0
}
