import { useLayoutEffect, useRef, type RefObject } from "react"

/** Long enough to follow, short enough not to hold up the answer. */
const SLIDE_MS = 300

/**
 * Slides the revealed card from the centered column to the start of two (#291); a phone keeps one column, so nothing slides.
 * Call the returned function just before dispatching the reveal, so the card's place before it is known.
 */
export function useSlideOnReveal(
  card: RefObject<HTMLElement | null>,
  revealed: boolean
): () => void {
  const before = useRef<DOMRect | null>(null)

  useLayoutEffect(() => {
    const start = before.current
    before.current = null
    const element = card.current
    if (!revealed || start === null || element === null) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const end = element.getBoundingClientRect()
    const dx = start.left - end.left
    const dy = start.top - end.top
    // No move across means the layout kept its column: any move down is the page scrolling.
    if (Math.abs(dx) < 1) return
    element.animate(
      [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }],
      { duration: SLIDE_MS, easing: "cubic-bezier(0.2, 0, 0, 1)" }
    )
  }, [card, revealed])

  return () => {
    before.current = card.current?.getBoundingClientRect() ?? null
  }
}
