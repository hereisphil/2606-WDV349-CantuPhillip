import { useEffect, useRef } from "react"

type ThinkTime = {
  /** Tell it each time a listening card's word starts playing. Only the first counts. */
  onPlay: () => void
  /** Raw `elapsedMs` for SUBMIT, REVEAL, FLIP and KNOW, which core caps (`capElapsedMs`). `null` before the first effect. */
  elapsedMs: () => number | null
  /** Since the card came up, played or not: Speed Review's countdown (#134), which has to be the same for every card. */
  sinceShownMs: () => number | null
}

/**
 * How long the learner has had the card on screen. A listening card's time starts when its
 * word first plays, not when it showed (#246): until then there is nothing to recall from.
 */
export function useThinkTime(
  /** The session's clock (`useActiveTime`), so hidden-tab time is left out. */
  activeMs: () => number | null,
  /** Changes each time a card comes up, which restarts the time. */
  showing: number
): ThinkTime {
  const shownMs = useRef(0)
  // Tagged with its showing, so a play reported before this showing's reset still counts for it.
  const played = useRef<{ showing: number; at: number | null } | null>(null)

  useEffect(() => {
    shownMs.current = activeMs() ?? 0
  }, [activeMs, showing])

  return {
    onPlay: () => {
      if (played.current?.showing !== showing) {
        played.current = { showing, at: activeMs() }
      }
    },
    elapsedMs: () => {
      const now = activeMs()
      const playedAt =
        played.current?.showing === showing ? played.current.at : null
      return now === null ? null : now - (playedAt ?? shownMs.current)
    },
    sinceShownMs: () => {
      const now = activeMs()
      return now === null ? null : now - shownMs.current
    },
  }
}
