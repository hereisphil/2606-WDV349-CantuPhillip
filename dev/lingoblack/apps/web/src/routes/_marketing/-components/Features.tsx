import type { JSX } from "react"
import { BookOpen, Eye, RefreshCw } from "lucide-react"
import { marketingSections } from "@/components/marketing-sections"
import { MarketingSection } from "./MarketingSection"
import { BRAND } from "@workspace/schemas/brand"

const features = [
  {
    icon: RefreshCw,
    title: "Spaced repetition with FSRS",
    description: `${BRAND.name} schedules each review with FSRS, the open algorithm that Anki also ships, right before you'd forget.`,
  },
  {
    icon: BookOpen,
    title: "A memory hook on every word",
    description: `Each word in a ${BRAND.name} course comes with a mnemonic. Community mnemonics are on the way.`,
  },
  {
    icon: Eye,
    title: "See before you sign up",
    description: "Browse every course and its first words with no account.",
  },
]

export function Features(): JSX.Element {
  return (
    <MarketingSection
      id={marketingSections.features}
      title={`Why ${BRAND.name}`}
      lede="Three things that turn a word you just met into one you never lose."
    >
      <div className="grid gap-6 sm:grid-cols-3">
        {features.map(({ icon: Icon, title, description }) => (
          <div
            key={title}
            className="rounded-xl border border-border bg-card p-6"
          >
            <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Icon className="size-5" />
            </span>
            <h3 className="mt-5 font-semibold text-primary">{title}</h3>
            <p className="mt-2 text-base text-muted-foreground">
              {description}
            </p>
          </div>
        ))}
      </div>
    </MarketingSection>
  )
}
