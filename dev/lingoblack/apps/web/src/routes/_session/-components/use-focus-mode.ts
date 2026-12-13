import { useSyncExternalStore } from "react"

/** Focus mode (#290): the session fills the screen through the Fullscreen API. The learner turns it on and off. */
export type FocusMode = {
  /** False where the browser can't make a page full screen, such as iPhone Safari. */
  available: boolean
  on: boolean
  toggle: () => void
}

function subscribe(onChange: () => void): () => void {
  document.addEventListener("fullscreenchange", onChange)
  return () => {
    document.removeEventListener("fullscreenchange", onChange)
  }
}

function isFullScreen(): boolean {
  return document.fullscreenElement !== null
}

function canGoFullScreen(): boolean {
  return (
    document.fullscreenEnabled &&
    typeof document.documentElement.requestFullscreen === "function"
  )
}

/**
 * The whole page goes full screen, not the session's root: menus and dialogs render in `body`,
 * outside any smaller element, and the page keeps its own scrolling and sticky header.
 */
function enterFocusMode(): void {
  // Refused without a click or key press, or by the learner: the session simply stays as it is.
  document.documentElement
    .requestFullscreen({ navigationUI: "hide" })
    .catch(() => {})
}

/** Leaves full screen, if the page is in it. */
export function leaveFocusMode(): void {
  if (!isFullScreen()) return
  document.exitFullscreen().catch(() => {})
}

/** Follows the browser, so leaving with its own controls or Esc updates the button too. */
export function useFocusMode(): FocusMode {
  const on = useSyncExternalStore(subscribe, isFullScreen, () => false)
  return {
    available: canGoFullScreen(),
    on,
    toggle: on ? leaveFocusMode : enterFocusMode,
  }
}
