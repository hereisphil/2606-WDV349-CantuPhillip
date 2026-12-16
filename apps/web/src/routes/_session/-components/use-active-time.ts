import { useCallback, useEffect, useRef } from "react"

/**
 * Ms since mount, minus the time the tab was hidden or the session paused (#134), so a break doesn't look slow.
 * `null` before the first effect. Think time (`useThinkTime`), Speed Review and a round's minutes read it.
 */
export function useActiveTime(paused: boolean): () => number | null {
  const startedAt = useRef<number | null>(null)
  const stoppedMs = useRef(0)
  const stoppedSince = useRef<number | null>(null)
  const pausedNow = useRef(paused)

  // Starts or stops the clock to match the tab and the pause. Refs, since nothing renders from it.
  const sync = useCallback((): void => {
    const at = performance.now()
    const stopped = document.hidden || pausedNow.current
    if (stopped && stoppedSince.current === null) {
      stoppedSince.current = at
    } else if (!stopped && stoppedSince.current !== null) {
      stoppedMs.current += at - stoppedSince.current
      stoppedSince.current = null
    }
  }, [])

  useEffect(() => {
    startedAt.current = performance.now()
    stoppedMs.current = 0
    stoppedSince.current = null
    sync()
    document.addEventListener("visibilitychange", sync)
    return () => {
      document.removeEventListener("visibilitychange", sync)
    }
  }, [sync])

  useEffect(() => {
    pausedNow.current = paused
    sync()
  }, [paused, sync])

  return useCallback(() => {
    if (startedAt.current === null) {
      return null
    }
    const now = performance.now()
    const stoppedNow =
      stoppedSince.current === null ? 0 : now - stoppedSince.current
    return now - startedAt.current - stoppedMs.current - stoppedNow
  }, [])
}
