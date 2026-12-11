import type { JSX } from "react"
import { marketingSections } from "@/components/marketing-sections"
import { HomeSection, SectionHeading } from "./HomeSection"

const messages = {
  eyebrow: "How it works",
  title: "From a new word to one you keep",
  steps: [
    {
      title: "Meet it with a story",
      body: "A short story ties the new word to one you know.",
    },
    {
      title: "Recall it",
      body: "Type the meaning, hear it, or see a picture of it.",
    },
    {
      title: "Say how well you knew it",
      body: "Be honest. Your answer sets the next review.",
    },
    {
      title: "It comes back on time",
      body: "Each word returns right before you would forget it.",
    },
  ],
} as const

/** Four numbered steps (#292). The hero's "See how it works" and the header's first section link land here. */
export function HowItWorks(): JSX.Element {
  return (
    <HomeSection
      id={marketingSections.whyMnemonics}
      labelledBy="how-it-works-title"
    >
      <SectionHeading
        id="how-it-works-title"
        eyebrow={messages.eyebrow}
        title={messages.title}
      />
      <ol className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {messages.steps.map((step, index) => (
          <li
            key={step.title}
            className="border-t-2 border-foreground-strong pt-5"
          >
            <p
              aria-hidden="true"
              className="text-sm font-semibold text-emphasis tabular-nums"
            >
              {String(index + 1).padStart(2, "0")}
            </p>
            <h3 className="mt-3 text-xl font-semibold text-foreground-strong">
              {step.title}
            </h3>
            <p className="mt-2 text-base leading-relaxed text-muted-foreground">
              {step.body}
            </p>
          </li>
        ))}
      </ol>
    </HomeSection>
  )
}
