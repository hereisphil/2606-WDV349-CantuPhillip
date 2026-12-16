import type { JSX } from "react"
import type { MnemonicStoryPart } from "@workspace/schemas/content/mnemonic"
import { StoryPart } from "@/components/story-part"
import { useFormatters } from "@/lib/formatters"

const messages = {
  eyebrow: "A story from Spanish Starter",
  caption: "Read it once, and <term>comer</term> stays.",
  progress:
    "{stories} of Spanish Starter's {words} words have a story so far. The plan is one for every word.",
} as const

/** Spanish Starter's comer story, word for word (#292). Not a customer quote: LingoBlack has none yet, and won't invent one. */
const comer: readonly MnemonicStoryPart[] = [
  { kind: "plain", text: "Eat too much and you fall into a food " },
  { kind: "keyword", text: "coma" },
  { kind: "plain", text: ": " },
  { kind: "term", text: "comer" },
  { kind: "plain", text: ", to eat." },
]

export function StoryQuote(): JSX.Element {
  const { format, number, rich } = useFormatters()
  // Counted at build time, so the line stays true as stories are written (#242).
  const counts = import.meta.env.COURSE_STATS.byCourse["spanish-starter"]
  return (
    <section aria-label={messages.eyebrow} className="py-20 lg:py-28">
      <figure className="mx-auto max-w-4xl scroll-reveal px-6">
        <p className="text-sm font-semibold text-emphasis">
          {messages.eyebrow}
        </p>
        <blockquote
          lang="en"
          className="mt-5 text-3xl leading-snug font-semibold tracking-tight text-balance text-foreground-strong lg:text-5xl lg:leading-tight"
        >
          {/* The quote marks belong to the page, not the story. */}
          <span aria-hidden="true">“</span>
          {comer.map((part, index) => (
            // Parts never reorder, so their position is a stable key.
            <StoryPart key={index} part={part} learningLanguage="es" />
          ))}
          <span aria-hidden="true">”</span>
        </blockquote>
        <figcaption className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
          <strong className="font-semibold text-foreground">
            {rich(messages.caption, {
              term: (chunk) => <span lang="es">{chunk}</span>,
            })}
          </strong>
          {counts === undefined
            ? null
            : ` ${format(messages.progress, {
                stories: number(counts.stories),
                words: number(counts.words),
              })}`}
        </figcaption>
      </figure>
    </section>
  )
}
