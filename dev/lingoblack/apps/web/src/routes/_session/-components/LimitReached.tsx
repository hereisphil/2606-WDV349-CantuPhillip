import { useState, type JSX } from "react"
import { Link, useNavigate } from "@tanstack/react-router"
import { ArrowLeft, CircleCheck, Clock, Hourglass } from "lucide-react"
import { buttonVariants } from "@workspace/ui/components/button"
import { Heading } from "@workspace/ui/components/heading"
import { Text } from "@workspace/ui/components/text"
import { cn } from "@workspace/ui/lib/utils"
import { useFormatters } from "@/lib/formatters"
import { opensAgainMessage } from "@/lib/review-limit"
import { ShortcutHint } from "./ShortcutHint"
import { useShortcutKeys } from "./use-shortcut-keys"

const messages = {
  heading: "That's all for today",
  body: "You reached today's review limit.",
  saved: {
    one: "{count} answer from this session is saved.",
    other: "{count} answers from this session are saved.",
  },
  unsaved: {
    one: "Your last answer isn't saved yet. Keep this page open, and it saves when studying opens.",
    other:
      "Your last {count} answers aren't saved yet. Keep this page open, and they save when studying opens.",
  },
  back: "Back to dashboard",
} as const

type LimitReachedProps = {
  /** When saving opens again, in ms since 1970. `null` when the API didn't say. */
  opensAt: number | null
  /** This session's answers, saved or not. */
  answered: number
  /** Answers that wait for the reset. */
  unsaved: number
}

function focusOnMount(element: HTMLElement | null): void {
  element?.focus()
}

/**
 * Ends a session at the API's daily review limit (#231): a planned stop, not
 * an error. Says what was saved and when studying opens again.
 */
export function LimitReached({
  opensAt,
  answered,
  unsaved,
}: LimitReachedProps): JSX.Element {
  const { plural, format, clock } = useFormatters()
  const navigate = useNavigate()
  useShortcutKeys({
    Enter: () => {
      void navigate({ to: "/dashboard" })
    },
  })
  // Read once, so "today" or "tomorrow" holds still while the page is open.
  const [now] = useState(() => new Date())
  const opensAgain = opensAgainMessage(
    opensAt === null ? null : new Date(opensAt),
    now,
    { clock, format }
  )
  const saved = answered - unsaved

  return (
    <div className="flex flex-col gap-4 sm:gap-6">
      <section
        ref={focusOnMount}
        tabIndex={-1}
        aria-labelledby="limit-reached-heading"
        className="flex animate-in flex-col items-center gap-3 rounded-xl border border-border bg-card p-5 text-center duration-300 outline-none fade-in slide-in-from-bottom-2 motion-reduce:animate-none sm:gap-4 sm:p-8"
      >
        <Heading id="limit-reached-heading" level={2} size="1">
          {messages.heading}
        </Heading>
        <Text variant="muted" className="text-pretty">
          {messages.body}
        </Text>
        <ul className="mt-1 flex w-full flex-col gap-3 border-t border-border pt-4 text-start sm:mt-2 sm:pt-6">
          <li className="flex items-start gap-3">
            <Clock
              aria-hidden="true"
              className="mt-0.5 size-5 shrink-0 text-muted-foreground"
            />
            <Text>{opensAgain}</Text>
          </li>
          {saved > 0 ? (
            <li className="flex items-start gap-3">
              <CircleCheck
                aria-hidden="true"
                className="mt-0.5 size-5 shrink-0 text-muted-foreground"
              />
              <Text>{plural(saved, messages.saved)}</Text>
            </li>
          ) : null}
          {unsaved > 0 ? (
            <li className="flex items-start gap-3">
              <Hourglass
                aria-hidden="true"
                className="mt-0.5 size-5 shrink-0 text-muted-foreground"
              />
              <Text>{plural(unsaved, messages.unsaved)}</Text>
            </li>
          ) : null}
        </ul>
      </section>
      <Link
        to="/dashboard"
        className={cn(
          buttonVariants({ variant: "cta", size: "touch-xl" }),
          "relative rounded-xl text-base"
        )}
        aria-keyshortcuts="Enter"
      >
        <ArrowLeft aria-hidden="true" className="rtl:rotate-180" />
        {messages.back}
        <ShortcutHint />
      </Link>
    </div>
  )
}
