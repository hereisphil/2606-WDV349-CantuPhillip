import type { JSX } from "react"
import {
  Focus,
  MonitorSmartphone,
  SunMoon,
  Volume2,
  type LucideIcon,
} from "lucide-react"
import { SectionHeading } from "./HomeSection"

const messages = {
  eyebrow: "Made for a few minutes a day",
  title: "Study anywhere, in short bursts",
  lede: "LingoBlack works the same on your phone and your computer.",
  keysTitle: "On a keyboard",
} as const

const chips: readonly { icon: LucideIcon; label: string }[] = [
  { icon: MonitorSmartphone, label: "Phone and computer" },
  { icon: Volume2, label: "Hear every word" },
  { icon: SunMoon, label: "Light and dark" },
  { icon: Focus, label: "Focus mode" },
]

/** The session's real shortcuts (`OutcomeDock`, `FlipButton`). Key names stay left to right in every language. */
const keys: readonly { action: string; key: string }[] = [
  { action: "Show the answer", key: "Enter or Space" },
  { action: "Say how well you knew it", key: "1 to 4" },
  { action: "Pick the suggested answer", key: "Enter" },
]

/** A black band (#292): where LingoBlack works, and its keys for anyone with a mouse and keyboard. */
export function AnywhereBand(): JSX.Element {
  return (
    <section aria-labelledby="anywhere-title" className="px-3 sm:px-4 lg:px-6">
      <div className="mx-auto grid max-w-6xl scroll-reveal grid-cols-[minmax(0,1fr)] gap-10 rounded-2xl border border-hero-border bg-hero px-6 py-12 text-hero-foreground sm:px-10 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-center lg:px-14 lg:py-16">
        <div>
          <SectionHeading
            id="anywhere-title"
            eyebrow={messages.eyebrow}
            title={messages.title}
            lede={messages.lede}
            tone="hero"
          />
          <ul className="mt-8 flex flex-wrap gap-2">
            {chips.map(({ icon: Icon, label }) => (
              <li
                key={label}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-hero-border bg-hero-chip px-4 text-base font-medium"
              >
                <Icon aria-hidden="true" className="size-4 text-cta" />
                {label}
              </li>
            ))}
          </ul>
        </div>
        {/* Only where there is a fine pointer: a phone has no keys to press. */}
        <div className="hidden rounded-xl border border-hero-border bg-hero-chip p-6 pointer-fine:block">
          <h3 className="text-sm font-semibold text-cta">
            {messages.keysTitle}
          </h3>
          <dl className="mt-3">
            {keys.map(({ action, key }) => (
              <div
                key={action}
                className="flex items-center justify-between gap-4 border-t border-hero-border py-3 first:border-t-0"
              >
                <dt className="text-base">{action}</dt>
                <dd>
                  <kbd
                    dir="ltr"
                    className="inline-flex min-h-8 items-center rounded-md border border-hero-border bg-hero px-2.5 py-1 text-center font-sans text-sm font-semibold"
                  >
                    {key}
                  </kbd>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
