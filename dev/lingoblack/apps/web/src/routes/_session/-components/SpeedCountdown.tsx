import { useEffect, useState, type JSX } from "react"
import { Timer } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import { useFormatters } from "@/lib/formatters"

const messages = {
  label: "Speed review",
  // The timer's name, so a screen reader reads "Time left, 7 seconds" when it gets there.
  timeLeft: "Time left",
  seconds: {
    one: "{count} second",
    other: "{count} seconds",
  },
  short: "{count}s",
} as const

/** How often the bar and the seconds catch up with the clock. */
const TICK_MS = 250
/** From here the bar turns red, with the number still beside it. */
const HURRY_MS = 3_000

type SpeedCountdownProps = {
  limitMs: number
  /** Active time since the card came up, from the session's clock. */
  sinceShownMs: () => number | null
  /** False while paused, or once the card is answered: the bar holds still. */
  running: boolean
}

/**
 * What is left of a Speed Review card's time (#134). The session's own timer settles the card; this only shows it,
 * so a slow render never costs the learner time.
 */
export function SpeedCountdown({
  limitMs,
  sinceShownMs,
  running,
}: SpeedCountdownProps): JSX.Element {
  const { plural } = useFormatters()
  const read = (): number => Math.max(0, limitMs - (sinceShownMs() ?? 0))
  const [leftMs, setLeftMs] = useState(read)

  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => {
      setLeftMs(Math.max(0, limitMs - (sinceShownMs() ?? 0)))
    }, TICK_MS)
    return () => {
      window.clearInterval(id)
    }
  }, [running, limitMs, sinceShownMs])

  const seconds = Math.ceil(leftMs / 1_000)
  const hurry = leftMs <= HURRY_MS

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3 text-sm font-semibold">
        <span className="flex items-center gap-1.5 text-muted-foreground">
          <Timer aria-hidden="true" className="size-4" />
          {messages.label}
        </span>
        <span
          role="timer"
          aria-label={messages.timeLeft}
          className={cn(
            "tabular-nums",
            hurry ? "text-destructive" : "text-foreground"
          )}
        >
          <span aria-hidden="true">
            {plural(seconds, { one: messages.short, other: messages.short })}
          </span>
          <span className="sr-only">{plural(seconds, messages.seconds)}</span>
        </span>
      </div>
      {/* The number says the same, so the bar is hidden from screen readers. */}
      <div
        aria-hidden="true"
        className="h-2 overflow-hidden rounded-full bg-muted"
      >
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-250 ease-linear motion-reduce:transition-none",
            hurry ? "bg-destructive" : "bg-primary"
          )}
          style={{ width: `${(leftMs / limitMs) * 100}%` }}
        />
      </div>
    </div>
  )
}
