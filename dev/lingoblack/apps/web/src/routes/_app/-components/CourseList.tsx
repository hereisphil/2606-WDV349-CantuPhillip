import { useId, useState, type JSX, type ReactNode } from "react"
import { Link } from "@tanstack/react-router"
import { Check, ChevronDown, Clock } from "lucide-react"
import { Button, buttonVariants } from "@workspace/ui/components/button"
import { Heading } from "@workspace/ui/components/heading"
import { cn } from "@workspace/ui/lib/utils"
import {
  extraNewCards,
  isCourseFinished,
} from "@workspace/core/study/course-progress"
import { useFormatters } from "@/lib/formatters"
import { learnMoreLink } from "@/lib/study-links"
import type { DashboardCourse } from "./dashboard-metrics"
import {
  courseAction,
  VISIBLE_COURSES,
  type CourseAction,
} from "./dashboard-model"
import { LanguageBadge } from "@/components/language-badge"

const messages = {
  heading: "Your other courses",
  toReview: {
    one: "{count} word to review",
    other: "{count} words to review",
  },
  newWords: {
    one: "{count} new word",
    other: "{count} new words",
  },
  allDone: "All done",
  // Every word started (#179): only reviews are left, which stay as they were.
  finished: "Finished",
  finishedToReview: {
    one: "Finished, {count} word to review",
    other: "Finished, {count} words to review",
  },
  // Verbs: the action, not a noun.
  review: "Review",
  reviewLabel: {
    one: "Review {count} word in {course}",
    other: "Review {count} words in {course}",
  },
  learn: "Learn",
  learnLabel: {
    one: "Learn {count} new word in {course}",
    other: "Learn {count} new words in {course}",
  },
  // After "All done": past today's new words, only if the learner wants (#258).
  learnMore: {
    one: "Learn {count} more",
    other: "Learn {count} more",
  },
  learnMoreLabel: {
    one: "Learn {count} more new word in {course}",
    other: "Learn {count} more new words in {course}",
  },
  showAll: {
    one: "Show all {count} course",
    other: "Show all {count} courses",
  },
  showFewer: "Show fewer courses",
  browse: "Browse courses",
} as const

const actionMessages = {
  review: { text: messages.review, label: messages.reviewLabel },
  learn: { text: messages.learn, label: messages.learnLabel },
} as const

function RowStatus({
  action,
  finished,
}: {
  action: CourseAction | null
  finished: boolean
}): JSX.Element {
  const { plural } = useFormatters()

  if (action === null) {
    return (
      <p className="flex items-center gap-1.5 text-base font-semibold text-foreground">
        <Check aria-hidden="true" className="size-4 text-success" />
        {finished ? messages.finished : messages.allDone}
      </p>
    )
  }

  // A finished course has no new words, so its only action is review.
  if (finished) {
    return (
      <p className="flex items-center gap-1.5 text-base text-foreground tabular-nums">
        <Check aria-hidden="true" className="size-4 shrink-0 text-success" />
        {plural(action.count, messages.finishedToReview)}
      </p>
    )
  }

  return (
    <p className="text-base text-foreground tabular-nums">
      {plural(
        action.count,
        action.mode === "review" ? messages.toReview : messages.newWords
      )}
    </p>
  )
}

/** Quieter than a row's Review or Learn: no border, so it never reads as the thing to do next. */
function LearnMoreLink({ course }: { course: DashboardCourse }): JSX.Element {
  const { plural } = useFormatters()
  const count = extraNewCards(course.unseenCount)

  return (
    <Link
      {...learnMoreLink(course.courseId, count)}
      aria-label={plural(count, messages.learnMoreLabel, {
        course: course.title,
      })}
      className={cn(
        buttonVariants({ variant: "ghost", size: "touch" }),
        "ms-auto font-semibold text-link"
      )}
    >
      {plural(count, messages.learnMore)}
    </Link>
  )
}

function CourseRow({
  course,
  lockedBy,
}: {
  course: DashboardCourse
  /** The id of the reason every button is off, or `null` while studying is open. */
  lockedBy: string | null
}): JSX.Element {
  const { plural } = useFormatters()
  const action = courseAction(course)

  return (
    // Wraps when a long translated button and the title cannot share a line: the button moves under it.
    <li className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3">
      <LanguageBadge tag={course.learningLanguage} />
      <div className="flex min-w-0 flex-1 basis-40 flex-col gap-0.5">
        {/* Plain text, not a heading: the list already groups the rows, and the page keeps six headings or fewer. */}
        <p className="text-base font-semibold text-pretty wrap-break-word text-foreground-strong">
          {course.title}
        </p>
        <RowStatus action={action} finished={isCourseFinished(course)} />
      </div>
      {/* The count stays in the status line so every row reads the same way; the button's name repeats it. */}
      {action === null ? (
        extraNewCards(course.unseenCount) > 0 && lockedBy === null ? (
          <LearnMoreLink course={course} />
        ) : null
      ) : lockedBy !== null ? (
        // Off, not gone, so the row keeps its shape until studying opens again.
        <Button
          variant="outline"
          size="touch"
          disabled
          aria-label={plural(action.count, actionMessages[action.mode].label, {
            course: course.title,
          })}
          aria-describedby={lockedBy}
          className="ms-auto"
        >
          {actionMessages[action.mode].text}
        </Button>
      ) : (
        <Link
          to="/study/$courseId"
          params={{ courseId: course.courseId }}
          search={{ mode: action.mode }}
          aria-label={plural(action.count, actionMessages[action.mode].label, {
            course: course.title,
          })}
          className={cn(
            buttonVariants({ variant: "outline", size: "touch" }),
            "ms-auto"
          )}
        >
          {actionMessages[action.mode].text}
        </Link>
      )}
    </li>
  )
}

/**
 * The other courses, most in need first; left out when there are none.
 * The Studying menu (`filter`) in the header narrows only this list.
 */
export function CourseList({
  courses,
  locked,
  filter,
  className,
}: {
  courses: readonly DashboardCourse[]
  /** Why every study button is off: the daily review limit (#231). `null` while studying is open. */
  locked: string | null
  filter: ReactNode
  /** Grid placement from the page. */
  className?: string | undefined
}): JSX.Element {
  const { plural } = useFormatters()
  const [expanded, setExpanded] = useState(false)
  const listId = useId()
  const lockedId = useId()

  const hidden = courses.length - VISIBLE_COURSES
  const shown = expanded ? courses : courses.slice(0, VISIBLE_COURSES)

  return (
    <section
      aria-labelledby="courses-heading"
      className={cn("flex flex-col gap-4", className)}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Heading id="courses-heading" level={2} size="3">
          {messages.heading}
        </Heading>
        {filter}
      </div>
      {locked === null ? null : (
        <p
          id={lockedId}
          className="flex items-start gap-2 text-base text-muted-foreground"
        >
          <Clock aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {locked}
        </p>
      )}
      <ul
        id={listId}
        className="divide-y rounded-xl border bg-card shadow-xs dark:shadow-none"
      >
        {shown.map((course) => (
          <CourseRow
            key={course.courseId}
            course={course}
            lockedBy={locked === null ? null : lockedId}
          />
        ))}
      </ul>
      {hidden > 0 ? (
        <Button
          variant="ghost"
          size="touch"
          aria-expanded={expanded}
          aria-controls={listId}
          onClick={() => {
            setExpanded((open) => !open)
          }}
          className="self-start"
        >
          {expanded
            ? messages.showFewer
            : plural(courses.length, messages.showAll)}
          <ChevronDown
            aria-hidden="true"
            className={cn(
              "transition-transform motion-reduce:transition-none",
              expanded && "rotate-180"
            )}
          />
        </Button>
      ) : null}
      <Link
        to="/courses"
        className="inline-flex min-h-11 items-center self-start text-base font-semibold text-link underline underline-offset-4"
      >
        {messages.browse}
      </Link>
    </section>
  )
}
