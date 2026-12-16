import type { JSX } from "react"
import { Check } from "lucide-react"
import type { CatalogCourse } from "@workspace/schemas/api/catalog"
import { useFormatters } from "@/lib/formatters"

const messages = {
  words: {
    one: "{count} word",
    other: "{count} words",
  },
  added: "Added",
  addedLabel: "On your dashboard",
} as const

/** A course's size and, for a learner who has it, "Added". One line for the list and the course's page. */
export function CourseFacts({
  course,
}: {
  course: Pick<CatalogCourse, "wordCount" | "added">
}): JSX.Element {
  const { plural } = useFormatters()

  return (
    <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-base text-foreground tabular-nums">
      <span>{plural(course.wordCount, messages.words)}</span>
      {course.added ? (
        <span
          title={messages.addedLabel}
          className="inline-flex items-center gap-1.5 font-semibold"
        >
          <Check aria-hidden="true" className="size-4 text-success" />
          {messages.added}
        </span>
      ) : null}
    </p>
  )
}
