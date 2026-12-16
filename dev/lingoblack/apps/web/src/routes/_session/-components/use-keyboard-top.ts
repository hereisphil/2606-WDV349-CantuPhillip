import { useSyncExternalStore } from "react"

/** Less than this is the browser's own bars coming and going, not a keyboard. */
const KEYBOARD_MIN_PX = 120

/**
 * Where a phone's keyboard starts, as getBoundingClientRect measures; null with no keyboard,
 * on a desktop, or zoomed in. Read from the visual viewport, which ends where the keyboard begins.
 */
export function useKeyboardTop(): number | null {
  return useSyncExternalStore(subscribe, keyboardTop, () => null)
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

function keyboardTop(): number | null {
  const viewport = window.visualViewport
  if (viewport === null || viewport.scale > 1) return null
  // Not innerHeight: iOS shrinks that when it pans to a low field. The layout viewport stays.
  const layout = document.documentElement.clientHeight
  if (layout - viewport.height < KEYBOARD_MIN_PX) return null
  return Math.round(viewport.offsetTop + viewport.height)
}
