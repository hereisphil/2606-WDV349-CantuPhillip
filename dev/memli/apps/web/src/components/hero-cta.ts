import { useLayoutEffect, useSyncExternalStore, type RefObject } from "react"

/**
 * Whether the home hero's main button is on screen (#198). The marketing
 * header hides its own amber button meanwhile, so a screen never shows two.
 */

let inView = false
const listeners = new Set<() => void>()

function setInView(next: boolean): void {
  if (next === inView) return
  inView = next
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** True while the hero's main button is on screen. */
export function useHeroCtaInView(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => inView,
    () => false
  )
}

/** Reports whether `ref` is on screen, until the hero leaves the page. */
export function useReportHeroCta(ref: RefObject<HTMLElement | null>): void {
  // Before paint, so the header never flashes its button over a visible hero.
  useLayoutEffect(() => {
    const element = ref.current
    if (element === null) return
    // The hero opens at the top of the page. The observer corrects it at once.
    setInView(true)
    // Under the sticky header counts as off screen.
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry?.isIntersecting === true)
      },
      { rootMargin: "-80px 0px 0px 0px" }
    )
    observer.observe(element)
    return () => {
      observer.disconnect()
      setInView(false)
    }
  }, [ref])
}
