import type { JSX } from "react"
import { useRouter } from "@tanstack/react-router"
import { Button } from "@workspace/ui/components/button"
import { Heading, type HeadingLevel } from "@workspace/ui/components/heading"
import { Text } from "@workspace/ui/components/text"
import { cn } from "@workspace/ui/lib/utils"

/**
 * What a route shows when its data couldn't load. The copy stays in each
 * route's `messages` (docs/i18n.md).
 */
export function LoadErrorCard({
  heading,
  level = 1,
  body,
  retry,
  className,
}: {
  heading: string
  /** 2 when the page keeps its own heading above the card. */
  level?: HeadingLevel
  body: string
  /** The button's label and the route's `reset`. Left out when trying again can't help. */
  retry?: { label: string; reset: () => void } | undefined
  className?: string | undefined
}): JSX.Element {
  const router = useRouter()
  return (
    <div
      role="alert"
      className={cn(
        "flex max-w-xl flex-col items-start gap-4 rounded-xl border border-border bg-card p-6",
        className
      )}
    >
      <Heading level={level} size="3">
        {heading}
      </Heading>
      <Text variant="muted">{body}</Text>
      {retry === undefined ? null : (
        <Button
          size="touch"
          onClick={() => {
            // The error boundary lets go, then the loaders run again.
            retry.reset()
            void router.invalidate()
          }}
        >
          {retry.label}
        </Button>
      )}
    </div>
  )
}
