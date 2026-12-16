import { useEffect, useEffectEvent } from "react"

type SpeedCountdown = {
  /** Whether the clock runs: a Speed Review card waiting for its answer, not paused (#134). */
  running: boolean
  /** Changes each time a card comes up, which starts a new countdown. */
  showing: number
  /** The card's time, from core's `speedReviewMs`. */
  limitMs: number
  /** Active time since the card came up (`useThinkTime`), so a pause or a hidden tab doesn't use it up. */
  sinceShownMs: () => number | null
  /** Called once if the time runs out on this showing. */
  onTimeUp: () => void
}

/**
 * Speed Review's timer for the card on screen. Keyed on the showing, so answering, pausing or the next card clears
 * it first, and a resume restarts it with what is left. Why not `use-effect-reducer`: docs/state-management.md.
 */
export function useSpeedCountdown({
  running,
  showing,
  limitMs,
  sinceShownMs,
  onTimeUp,
}: SpeedCountdown): void {
  const timeUp = useEffectEvent(onTimeUp)
  const used = useEffectEvent(() => sinceShownMs() ?? 0)

  useEffect(() => {
    if (!running) return
    const id = window.setTimeout(
      () => {
        timeUp()
      },
      Math.max(0, limitMs - used())
    )
    return () => {
      window.clearTimeout(id)
    }
  }, [running, showing, limitMs])
}
