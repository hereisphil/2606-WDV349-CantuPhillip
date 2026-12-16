import type { MouseEvent, TouchEvent } from "react"

/**
 * Handlers for an on-screen key (#147). It never takes focus from the answer field, and each
 * finger is its own press: iOS merges two touches at once into one click between their keys.
 */
export function keyPress(onPress: () => void): {
  onMouseDown: (event: MouseEvent) => void
  onTouchEnd: (event: TouchEvent) => void
  onClick: () => void
} {
  return {
    onMouseDown: (event) => {
      event.preventDefault()
    },
    onTouchEnd: (event) => {
      // A touch that scrolled the page can't be cancelled, and types nothing.
      if (!event.cancelable) return
      // No click follows, so the key goes in once, and focus stays in the field.
      event.preventDefault()
      onPress()
    },
    // A mouse, or Enter and Space on a focused key.
    onClick: onPress,
  }
}
