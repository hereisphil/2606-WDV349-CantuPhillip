import { useLayoutEffect, useSyncExternalStore, type RefObject } from "react"

/**
 * Whether parts of the home hero are on screen. The marketing header hides
 * its own copy of each meanwhile, so a screen never shows two (#198, #251).
 */

type InViewSignal = {
  useInView: () => boolean
  useReport: (ref: RefObject<HTMLElement | null>) => void
}

function createInViewSignal(): InViewSignal {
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

  function useInView(): boolean {
    return useSyncExternalStore(
      subscribe,
      () => inView,
      () => false
    )
  }

  function useReport(ref: RefObject<HTMLElement | null>): void {
    // Before paint, so the header never flashes its copy over a visible hero.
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

  return { useInView, useReport }
}

const heroCta = createInViewSignal()
const heroLogo = createInViewSignal()

/** True while the hero's main button is on screen. */
export const useHeroCtaInView = heroCta.useInView
/** Reports whether the hero's main button is on screen, until the hero leaves the page. */
export const useReportHeroCta = heroCta.useReport

/** True while the hero's brand mark is on screen. */
export const useHeroLogoInView = heroLogo.useInView
/** Reports whether the hero's brand mark is on screen, until the hero leaves the page. */
export const useReportHeroLogo = heroLogo.useReport
