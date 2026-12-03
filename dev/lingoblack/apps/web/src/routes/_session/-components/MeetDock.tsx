import { useEffect, useEffectEvent, type JSX } from "react"
import { ArrowRight } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { KnownButton } from "./KnownButton"
import { useActiveTime } from "./use-active-time"

const messages = {
  region: "Meet this word",
  next: "Next",
  enterKey: "Enter",
} as const

/** Enter and Space already act on these when they have focus. */
const interactive =
  "a[href], button, input, textarea, select, summary, [role='button'], [contenteditable='true']"

/**
 * Enter moves on, like the amber button. A focused control keeps Enter, so the
 * mnemonic's arrows and "I already know it" still work.
 */
function useEnterGoesNext(onNext: () => void): void {
  const onKeyDown = useEffectEvent((event: KeyboardEvent): void => {
    if (
      event.key !== "Enter" ||
      event.defaultPrevented ||
      event.isComposing ||
      // Enter held down from the last card must not skip this one.
      event.repeat ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      event.shiftKey ||
      (event.target instanceof Element &&
        event.target.closest(interactive) !== null)
    ) {
      return
    }
    event.preventDefault()
    onNext()
  })

  useEffect(() => {
    const listener = (event: KeyboardEvent): void => onKeyDown(event)
    window.addEventListener("keydown", listener)
    return () => {
      window.removeEventListener("keydown", listener)
    }
  }, [])
}

type MeetDockProps = {
  onNext: () => void
  /** Only for a word the learner has never reviewed (`canMarkKnown`). */
  onKnow?: ((elapsedMs: number | null) => void) | undefined
}

/** The way on from a word being met (#241), sticky so Next stays on a phone's first screen. */
// Mount one per word (keyed by card id) so the "I already know it" timer starts with it.
export function MeetDock({ onNext, onKnow }: MeetDockProps): JSX.Element {
  const elapsedMs = useActiveTime()
  useEnterGoesNext(onNext)

  return (
    <div
      role="group"
      aria-label={messages.region}
      // The root's bottom scroll padding keeps focused and scrolled-to content out from under the dock (WCAG 2.4.11).
      className="sticky bottom-0 z-10 border-t border-border bg-card px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6 sm:pt-4 sm:pb-[max(1rem,env(safe-area-inset-bottom))] [:root:has(&)]:scroll-pb-32"
    >
      {/* Next fills what "I already know it" leaves, so neither wraps at 360 px. */}
      <div className="mx-auto flex w-full max-w-xl items-center justify-end gap-2 sm:gap-3">
        {onKnow === undefined ? null : (
          <KnownButton
            onKnow={() => {
              onKnow(elapsedMs())
            }}
          />
        )}
        <Button
          variant="cta"
          size="touch-xl"
          className="relative flex-1 rounded-xl px-5 text-base font-semibold sm:max-w-1/2"
          aria-keyshortcuts="Enter"
          onKeyDown={(event) => {
            // A held Enter repeats a focused button's click: only the first press counts.
            if (event.key === "Enter" && event.repeat) {
              event.preventDefault()
            }
          }}
          onClick={onNext}
        >
          {messages.next}
          <ArrowRight aria-hidden="true" className="rtl:rotate-180" />
          {/* Shortcut hint only on hover or keyboard focus, and only with a mouse or trackpad, as in the outcome dock. */}
          <kbd
            aria-hidden="true"
            className="pointer-events-none absolute end-3 hidden rounded border border-border bg-muted px-1.5 py-0.5 font-sans text-sm font-medium text-muted-foreground opacity-0 transition-opacity group-hover/button:opacity-100 group-focus-visible/button:opacity-100 motion-reduce:transition-none pointer-fine:block"
          >
            {messages.enterKey}
          </kbd>
        </Button>
      </div>
    </div>
  )
}
