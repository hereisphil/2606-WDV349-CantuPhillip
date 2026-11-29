import type { JSX } from "react"
import { Check, Info } from "lucide-react"
import { Heading } from "@workspace/ui/components/heading"
import { Text } from "@workspace/ui/components/text"
import { cn } from "@workspace/ui/lib/utils"
import { BRAND } from "@workspace/schemas/brand"

const messages = {
  heading: `Welcome to ${BRAND.name}!`,
  intro: "Every account starts with a course, so you can learn right away.",
  stepsLabel: "How to start",
  steps: ["Pick a course below", "Make your account", "Learn your first words"],
  inviteKept: "Your invite code is saved for step 2.",
  inviteNeeded: `${BRAND.name} is invite-only for now. Have your invite code ready.`,
} as const

/**
 * The catalog's greeting for a visitor on their way to an account (#198):
 * `/courses?welcome=true`. Every sign-up starts here, from a course.
 */
export function CatalogWelcome({
  inviteKept,
}: {
  /** Whether an invite link's code is kept for this tab (`lib/invite.ts`). */
  inviteKept: boolean
}): JSX.Element {
  return (
    // The steps sit in a row once there is room, measured on this block.
    <div className="@container flex w-full flex-col gap-5">
      <div className="flex flex-col gap-2">
        <Heading level={1} size="2">
          {messages.heading}
        </Heading>
        <Text variant="muted">{messages.intro}</Text>
      </div>

      <ol
        aria-label={messages.stepsLabel}
        className="flex flex-col gap-3 @[34rem]:flex-row @[34rem]:gap-6"
      >
        {messages.steps.map((step, index) => {
          const current = index === 0
          return (
            <li
              key={step}
              aria-current={current ? "step" : undefined}
              className="flex items-center gap-3"
            >
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold tabular-nums",
                  current
                    ? "bg-primary text-primary-foreground"
                    : "border border-border-strong text-foreground"
                )}
              >
                {index + 1}
              </span>
              <span
                className={cn(
                  "text-base text-pretty",
                  current
                    ? "font-semibold text-foreground-strong"
                    : "text-foreground"
                )}
              >
                {step}
              </span>
            </li>
          )
        })}
      </ol>

      <p className="flex items-start gap-2 text-base text-pretty text-foreground">
        {inviteKept ? (
          <Check
            aria-hidden="true"
            className="mt-1 size-4 shrink-0 text-success"
          />
        ) : (
          <Info
            aria-hidden="true"
            className="mt-1 size-4 shrink-0 text-muted-foreground"
          />
        )}
        {inviteKept ? messages.inviteKept : messages.inviteNeeded}
      </p>
    </div>
  )
}
