import type { JSX } from "react"
import { EXERCISES } from "@workspace/core/study/exercise"
import { cn } from "@workspace/ui/lib/utils"
import { useFormatters } from "@/lib/formatters"

const messages = {
  label: "LingoBlack in numbers",
  courses: "courses, in Spanish and French",
  words: "words, each in a real sentence",
  stories: "memory stories written so far",
  ways: "ways to practice every word",
} as const

/** Four true numbers under the hero (#292), counted from the course files at build time (`course-stats.ts`). */
export function StatsStrip(): JSX.Element {
  const { number } = useFormatters()
  const { courses, words, stories } = import.meta.env.COURSE_STATS
  const stats = [
    { value: courses, label: messages.courses },
    { value: words, label: messages.words },
    { value: stories, label: messages.stories },
    { value: EXERCISES.length, label: messages.ways },
  ]
  return (
    <section
      aria-label={messages.label}
      className="mx-auto max-w-6xl px-6 pt-12"
    >
      <ul className="grid grid-cols-2 border-y lg:grid-cols-4">
        {stats.map(({ value, label }, index) => (
          <li
            key={label}
            className={cn(
              "flex flex-col gap-3 px-6 py-7",
              // Dividers between columns, and between the rows of the phone's two by two.
              index % 2 === 1 && "border-s",
              index > 1 && "max-lg:border-t",
              index === 2 && "lg:border-s"
            )}
          >
            <span className="text-5xl leading-none font-bold tracking-tighter text-foreground-strong lg:text-6xl">
              {number(value)}
            </span>{" "}
            <span className="text-base text-muted-foreground">{label}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
