import { useSyncExternalStore } from "react"

function subscribe(listener: () => void): () => void {
  window.addEventListener("scroll", listener, { passive: true })
  return () => window.removeEventListener("scroll", listener)
}

/** True once the page has scrolled away from its very top. */
export function useWindowScrolled(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.scrollY > 0,
    () => false
  )
}
