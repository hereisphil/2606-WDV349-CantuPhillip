import { readdirSync, readFileSync } from "node:fs"
import path from "node:path"

/** What the homepage counts (#292). Counted from the course files at build time, so the numbers stay true as stories are written. */
export type CourseStats = {
  courses: number
  words: number
  stories: number
  /** The same counts for each published course, by its id. */
  byCourse: Record<string, { words: number; stories: number }>
}

type CourseFile = {
  course: { courseId: string; published: boolean }
  cards: readonly { mnemonics?: readonly unknown[] }[]
}

export function courseStats(
  coursesDir = path.resolve(import.meta.dirname, "../api/courses")
): CourseStats {
  const published = readdirSync(coursesDir)
    .filter((name) => name.endsWith(".json"))
    .map(
      (name) =>
        JSON.parse(
          readFileSync(path.join(coursesDir, name), "utf8")
        ) as CourseFile
    )
    .filter((file) => file.course.published)
  const storied = (cards: CourseFile["cards"]): number =>
    cards.filter((card) => (card.mnemonics?.length ?? 0) > 0).length
  const cards = published.flatMap((file) => file.cards)
  return {
    courses: published.length,
    words: cards.length,
    stories: storied(cards),
    byCourse: Object.fromEntries(
      published.map((file) => [
        file.course.courseId,
        { words: file.cards.length, stories: storied(file.cards) },
      ])
    ),
  }
}

/** `import.meta.env.COURSE_STATS`, for Vite's and Vitest's `define`. */
export function courseStatsDefine(): Record<string, string> {
  return { "import.meta.env.COURSE_STATS": JSON.stringify(courseStats()) }
}
