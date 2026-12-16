import type { JSX } from "react"
import { cn } from "@workspace/ui/lib/utils"
import { HomeSection, SectionHeading } from "./HomeSection"

const messages = {
  eyebrow: "Two ways to study",
  title: "Learn new words. Keep the old ones.",
  modes: [
    {
      tag: "Learn",
      title: "Meet new words",
      points: [
        {
          title: "A few at a time",
          body: "Meet a small batch, then practice them right away.",
        },
        {
          title: "Every word in a sentence",
          body: "See how it is really used, with a translation.",
        },
        {
          title: "Skip what you know",
          body: "Already know a word? Mark it and move on.",
        },
      ],
    },
    {
      tag: "Review",
      title: "Keep what you learned",
      points: [
        {
          title: "Words come back on time",
          body: "Each review is set from your last answer.",
        },
        {
          title: "A daily goal",
          body: "Your dashboard shows what is waiting today.",
        },
        {
          title: "Days of study",
          body: "See how many days you have studied.",
        },
      ],
    },
  ],
} as const

/** Learn and Review side by side (#292): a light card and a black one, so the two read as a pair. */
export function StudyModes(): JSX.Element {
  return (
    <HomeSection labelledBy="study-modes-title" className="pt-0 lg:pt-0">
      <SectionHeading
        id="study-modes-title"
        eyebrow={messages.eyebrow}
        title={messages.title}
      />
      <div className="mt-12 grid gap-4 lg:grid-cols-2">
        {messages.modes.map((mode, index) => {
          const onHero = index === 1
          return (
            <article
              key={mode.tag}
              aria-labelledby={`study-mode-${mode.tag}`}
              className={cn(
                "rounded-2xl border p-7 lg:p-9",
                onHero
                  ? "border-hero-border bg-hero text-hero-foreground"
                  : "bg-card text-foreground"
              )}
            >
              <p
                className={cn(
                  "text-sm font-semibold",
                  onHero ? "text-cta" : "text-emphasis"
                )}
              >
                {mode.tag}
              </p>
              <h3
                id={`study-mode-${mode.tag}`}
                className={cn(
                  "mt-2 text-2xl font-semibold",
                  onHero ? "text-hero-foreground" : "text-foreground-strong"
                )}
              >
                {mode.title}
              </h3>
              <ul className="mt-6">
                {mode.points.map((point) => (
                  <li
                    key={point.title}
                    className={cn(
                      "border-t py-4",
                      onHero && "border-hero-border"
                    )}
                  >
                    <p className="text-lg font-semibold">{point.title}</p>
                    <p
                      className={cn(
                        "mt-1 text-base",
                        onHero
                          ? "text-hero-muted-foreground"
                          : "text-muted-foreground"
                      )}
                    >
                      {point.body}
                    </p>
                  </li>
                ))}
              </ul>
            </article>
          )
        })}
      </div>
    </HomeSection>
  )
}
