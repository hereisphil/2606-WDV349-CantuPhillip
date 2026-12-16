import { useEffect, useEffectEvent } from "react"

/**
 * When leaving pauses the session (#134). `off`: never; a hidden tab only stops the clock. `tab`: Speed Review, whose
 * card would otherwise wait, frozen, beside a dictionary. `window`: Classroom mode, which counts another app too.
 */
export type PauseWhenAway = "off" | "tab" | "window"

/** Calls `onAway` each time the learner leaves the tab, or the window too, as `when` says. */
export function usePauseWhenAway(
  when: PauseWhenAway,
  onAway: () => void
): void {
  const away = useEffectEvent(onAway)

  useEffect(() => {
    if (when === "off") return
    function onVisibilityChange(): void {
      if (document.hidden) away()
    }
    function onBlur(): void {
      away()
    }
    document.addEventListener("visibilitychange", onVisibilityChange)
    if (when === "window") window.addEventListener("blur", onBlur)
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange)
      window.removeEventListener("blur", onBlur)
    }
  }, [when])
}
