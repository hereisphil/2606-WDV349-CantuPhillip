import type { JSX } from "react"
import { Link } from "@tanstack/react-router"
import { ChevronRight } from "lucide-react"
import type { CatalogCourse } from "@workspace/schemas/api/catalog"
import { LanguageBadge } from "@/components/language-badge"
import { CourseFacts } from "./CourseFacts"

function CatalogRow({ course }: { course: CatalogCourse }): JSX.Element {
  return (
    // The title's link covers the whole row (its ::after), so the row is one target with one name.
    <li className="relative flex items-start gap-3 px-4 py-4 first:rounded-t-xl last:rounded-b-xl hover:bg-muted/60 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-ring">
      <LanguageBadge tag={course.learningLanguage} />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        {/* Plain text, not a heading: the list groups the rows (as on the dashboard). */}
        <p className="text-base font-semibold text-pretty wrap-break-word text-foreground-strong">
          <Link
            to="/courses/$courseId"
            params={{ courseId: course.courseId }}
            className="outline-none after:absolute after:inset-0 after:content-['']"
          >
            {course.title}
          </Link>
        </p>
        <p className="text-base text-pretty wrap-break-word text-muted-foreground">
          {course.description}
        </p>
        <CourseFacts course={course} />
      </div>
      <ChevronRight
        aria-hidden="true"
        className="mt-0.5 size-5 shrink-0 self-center text-muted-foreground"
      />
    </li>
  )
}

/** The published courses, one row each. "Added" shows only to a signed-in learner. */
export function CatalogList({
  courses,
}: {
  courses: readonly CatalogCourse[]
}): JSX.Element {
  return (
    <ul className="divide-y rounded-xl border bg-card shadow-xs dark:shadow-none">
      {courses.map((course) => (
        <CatalogRow key={course.courseId} course={course} />
      ))}
    </ul>
  )
}
