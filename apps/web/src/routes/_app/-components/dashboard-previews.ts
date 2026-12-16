import type { CatalogCourse } from "@workspace/schemas/api/catalog"
import { addDays, localDateKey } from "@/lib/dates"
import type {
  DailyStudy,
  DashboardCourse,
  DashboardMetrics,
} from "./dashboard-metrics"

/** A seeded dashboard state for `?preview=` in development builds. */
export type DashboardPreview = {
  metrics: DashboardMetrics
  /** Shows the page for a dashboard that couldn't load, instead of the numbers. */
  loadFailed?: true
  /** What `GET /api/catalog` lists, for a finished course's next one (#179). */
  catalog?: CatalogCourse[]
}

// Relative to page load so "2 hours ago" stays true whenever the prototype is opened.
const seededAt = Date.now()

/** A reset nine hours after page load, as a learner at the daily review limit sees it (#231). */
function resetsLater(): string {
  return new Date(seededAt + 9 * 60 * 60 * 1000).toISOString()
}

export function hoursAgo(hours: number): string {
  return new Date(seededAt - hours * 60 * 60 * 1000).toISOString()
}

function hoursFromNow(hours: number): string {
  return hoursAgo(-hours)
}

function recentDays(
  cardsOldestFirst: readonly number[],
  clearedDaysAgo: readonly number[] = []
): DailyStudy[] {
  const today = new Date(seededAt)
  const lastIndex = cardsOldestFirst.length - 1
  return cardsOldestFirst.map((cardsStudied, index) => ({
    date: localDateKey(addDays(today, index - lastIndex)),
    cardsStudied,
    cleared: clearedDaysAgo.includes(lastIndex - index),
  }))
}

/** Every word in the learner's only course started: no new words left (#179). */
function finishedCourse(
  counts: Partial<DashboardCourse> = {}
): DashboardCourse {
  return course("spanish-core-1000", "Spanish Core 1000", "es", {
    newAvailable: 0,
    masteredCount: 640,
    learningCount: 360,
    unseenCount: 0,
    lastReviewedAt: hoursAgo(1),
    ...counts,
  })
}

function listed(
  courseId: string,
  title: string,
  learningLanguage: string,
  details: Partial<CatalogCourse> = {}
): CatalogCourse {
  return {
    courseId,
    title,
    learningLanguage,
    answerLanguage: "en",
    description: "Everyday words you will hear first, each with a story.",
    wordCount: 400,
    added: false,
    follows: null,
    ...details,
  }
}

/** A catalog where one Spanish course follows the finished one. */
function buildCatalog(): CatalogCourse[] {
  return [
    listed("french-travel-phrases", "French Travel Phrases", "fr"),
    listed("spanish-at-the-table", "Spanish at the Table", "es", {
      follows: "spanish-core-1000",
    }),
    listed("spanish-core-1000", "Spanish Core 1000", "es", {
      wordCount: 1000,
      added: true,
    }),
    listed("spanish-for-travelers", "Spanish for Travelers", "es"),
  ]
}

/** What every snapshot starts from, and the e2e API stand-in too (`e2e/api.ts`). */
function buildBase(): DashboardMetrics {
  return {
    courses: [
      {
        courseId: "spanish-core-1000",
        title: "Spanish Core 1000",
        learningLanguage: "es",
        dueCount: 16,
        newAvailable: 10,
        masteredCount: 52,
        learningCount: 148,
        unseenCount: 800,
        trickyCount: 4,
        lastReviewedAt: hoursAgo(2),
        nextReviewAt: hoursFromNow(5),
      },
      {
        courseId: "japanese-kana",
        title: "Japanese Hiragana & Katakana",
        learningLanguage: "ja",
        dueCount: 8,
        newAvailable: 5,
        masteredCount: 18,
        learningCount: 40,
        unseenCount: 34,
        trickyCount: 3,
        lastReviewedAt: hoursAgo(26),
        nextReviewAt: hoursFromNow(5),
      },
      {
        courseId: "french-travel-phrases",
        title: "French Travel Phrases",
        learningLanguage: "fr",
        dueCount: 0,
        newAvailable: 10,
        masteredCount: 20,
        learningCount: 30,
        unseenCount: 200,
        trickyCount: 0,
        lastReviewedAt: hoursAgo(72),
        nextReviewAt: hoursFromNow(5),
      },
      {
        courseId: "portuguese-essentials",
        title: "Portuguese Essentials",
        learningLanguage: "pt",
        dueCount: 0,
        newAvailable: 0,
        masteredCount: 10,
        learningCount: 30,
        unseenCount: 80,
        trickyCount: 0,
        lastReviewedAt: hoursAgo(24 * 14),
        nextReviewAt: hoursFromNow(5),
      },
    ],
    dailyGoal: {
      target: 50,
      days: recentDays([12, 50, 64, 31, 0, 55, 24], [3]),
    },
    daysOfStudy: 12,
    progressTrends: {
      retentionPercent: 84,
      newCardsThisMonth: 142,
      // A learner spelling strictly in Spanish, and typing French the forgiving way (#147).
      spelling: [
        {
          learningLanguage: "es",
          checked: 48,
          exact: 41,
          slips: { letters: 2, accent: 4, case: 1, punctuation: 3, spacing: 0 },
        },
        {
          learningLanguage: "fr",
          checked: 9,
          exact: 9,
          slips: { letters: 0, accent: 0, case: 0, punctuation: 0, spacing: 0 },
        },
      ],
    },
    reviewBudget: { remaining: 1_000, resetsAt: null },
  }
}

// Pure, like the snapshots below: a production build drops what nothing reads (#113).
const base = /* @__PURE__ */ buildBase()

function withToday(cardsStudied: number): DashboardMetrics["dailyGoal"] {
  const days = base.dailyGoal.days
  return {
    ...base.dailyGoal,
    days: days.map((day, index) =>
      index === days.length - 1 ? { ...day, cardsStudied } : day
    ),
  }
}

function course(
  courseId: string,
  title: string,
  learningLanguage: string,
  counts: Partial<DashboardCourse> = {}
): DashboardCourse {
  return {
    courseId,
    title,
    learningLanguage,
    dueCount: 0,
    newAvailable: 10,
    masteredCount: 20,
    learningCount: 40,
    unseenCount: 140,
    trickyCount: 0,
    lastReviewedAt: hoursAgo(48),
    nextReviewAt: hoursFromNow(20),
    ...counts,
  }
}

function buildManyCourses(): DashboardCourse[] {
  return [
    ...base.courses,
    course("german-a1", "German A1 Foundations", "de", {
      dueCount: 5,
      lastReviewedAt: hoursAgo(5),
    }),
    course("italian-food", "Italian at the Table", "it", { dueCount: 3 }),
    course("korean-hangul", "Korean Hangul in a Week", "ko", { dueCount: 2 }),
    course("mandarin-hsk1", "Mandarin HSK 1", "zh", { newAvailable: 0 }),
    course("arabic-script", "Arabic Script Basics", "ar", {
      lastReviewedAt: null,
      masteredCount: 0,
      learningCount: 0,
    }),
    course("dutch-verbs", "Dutch Irregular Verbs", "nl", {
      lastReviewedAt: hoursAgo(24 * 40),
    }),
    course("swedish-travel", "Swedish for Travelers", "sv", {
      newAvailable: 0,
    }),
    course("polish-cases", "Polish Noun Cases", "pl", { dueCount: 1 }),
  ]
}

/** Several courses in one learning language, so the language filter stays hidden. */
function buildSameLanguageCourses(): DashboardCourse[] {
  return [
    ...base.courses.slice(0, 1),
    course("spanish-verbs", "Spanish Verb Conjugations", "es", {
      dueCount: 12,
      trickyCount: 2,
      lastReviewedAt: hoursAgo(20),
    }),
    course("spanish-travel", "Spanish for Travelers", "es", {
      dueCount: 4,
      lastReviewedAt: hoursAgo(30),
    }),
    course("spanish-food", "Spanish at the Table", "es", {
      newAvailable: 8,
      lastReviewedAt: hoursAgo(72),
    }),
    course("spanish-idioms", "Everyday Spanish Idioms", "es", {
      newAvailable: 0,
      lastReviewedAt: hoursAgo(24 * 6),
    }),
    course("spanish-subjunctive", "The Spanish Subjunctive", "es", {
      lastReviewedAt: null,
      masteredCount: 0,
      learningCount: 0,
    }),
    course("spanish-false-friends", "Spanish False Friends", "es", {
      newAvailable: 0,
      masteredCount: 90,
      learningCount: 10,
      unseenCount: 0,
      lastReviewedAt: hoursAgo(24 * 21),
    }),
    course("spanish-numbers", "Spanish Numbers & Time", "es", {
      dueCount: 2,
      lastReviewedAt: hoursAgo(24 * 3),
    }),
  ]
}

export const previewNames = [
  "default",
  "no-courses",
  "learn",
  "caught-up",
  "finished",
  "finished-review",
  "finished-no-next",
  "finished-in-list",
  "goal-met",
  "one-course",
  "many-courses",
  "same-language",
  "long-titles",
  "large-numbers",
  "limit-close",
  "limit-reached",
  "load-error",
] as const

export type PreviewName = (typeof previewNames)[number]

function buildPreviews(): Record<PreviewName, DashboardPreview> {
  return {
    default: { metrics: base },
    "no-courses": {
      metrics: {
        ...base,
        courses: [],
        dailyGoal: { ...base.dailyGoal, days: [] },
        daysOfStudy: 0,
      },
    },
    learn: {
      metrics: {
        ...base,
        courses: base.courses.map((d) => ({ ...d, dueCount: 0 })),
      },
    },
    "caught-up": {
      metrics: {
        ...base,
        courses: base.courses.map((d) => ({
          ...d,
          dueCount: 0,
          newAvailable: 0,
        })),
      },
    },
    finished: {
      metrics: {
        ...base,
        courses: [finishedCourse()],
        dailyGoal: withToday(18),
      },
      catalog: buildCatalog(),
    },
    "finished-review": {
      metrics: {
        ...base,
        courses: [
          finishedCourse({ dueCount: 24, lastReviewedAt: hoursAgo(20) }),
        ],
      },
    },
    // Nothing else in Spanish yet, as at launch: every course is the way on.
    "finished-no-next": {
      metrics: {
        ...base,
        courses: [finishedCourse({ trickyCount: 3 })],
        dailyGoal: withToday(18),
      },
      catalog: buildCatalog().filter(
        (listing) =>
          listing.learningLanguage !== "es" ||
          listing.courseId === "spanish-core-1000"
      ),
    },
    // The next course added: the finished one moves into "Your other courses".
    "finished-in-list": {
      metrics: {
        ...base,
        courses: [
          finishedCourse({ dueCount: 6 }),
          course("spanish-at-the-table", "Spanish at the Table", "es", {
            dueCount: 9,
            masteredCount: 0,
            learningCount: 30,
            unseenCount: 370,
            lastReviewedAt: hoursAgo(3),
          }),
          course("spanish-for-travelers", "Spanish for Travelers", "es", {
            newAvailable: 0,
            masteredCount: 120,
            learningCount: 80,
            unseenCount: 0,
            lastReviewedAt: hoursAgo(30),
          }),
        ],
      },
    },
    "goal-met": {
      metrics: {
        ...base,
        courses: base.courses.map((d) => ({ ...d, dueCount: 0 })),
        dailyGoal: withToday(56),
      },
    },
    "one-course": {
      metrics: {
        ...base,
        courses: base.courses.slice(0, 1),
        daysOfStudy: 1,
      },
    },
    "many-courses": { metrics: { ...base, courses: buildManyCourses() } },
    "same-language": {
      metrics: {
        ...base,
        courses: buildSameLanguageCourses(),
      },
    },
    "long-titles": {
      metrics: {
        ...base,
        courses: [
          course(
            "spanish-healthcare",
            "Spanish for Healthcare Professionals: Clinical Vocabulary, Patient Interviews, and Emergency Phrases",
            "es",
            { dueCount: 14, lastReviewedAt: hoursAgo(1) }
          ),
          course(
            "german-compounds",
            "Donaudampfschifffahrtsgesellschaftskapitänsmützen und andere zusammengesetzte Wörter",
            "de",
            { dueCount: 9 }
          ),
          course(
            "japanese-business",
            "Japanese Business Etiquette, Keigo, and Formal Email Writing for the Workplace",
            "ja",
            { newAvailable: 0 }
          ),
        ],
      },
    },
    "large-numbers": {
      metrics: {
        ...base,
        courses: base.courses.map((d, index) =>
          index === 0
            ? {
                ...d,
                dueCount: 1284,
                newAvailable: 250,
                masteredCount: 12450,
                learningCount: 8320,
                unseenCount: 4230,
              }
            : d
        ),
        dailyGoal: {
          target: 300,
          days: base.dailyGoal.days.map((day, index, days) => ({
            ...day,
            cardsStudied:
              index === days.length - 1 ? 318 : day.cardsStudied * 6,
          })),
        },
        progressTrends: { ...base.progressTrends, newCardsThisMonth: 24318 },
        daysOfStudy: 1000,
      },
    },
    "limit-close": {
      metrics: {
        ...base,
        reviewBudget: { remaining: 37, resetsAt: resetsLater() },
      },
    },
    "limit-reached": {
      metrics: {
        ...base,
        reviewBudget: { remaining: 0, resetsAt: resetsLater() },
      },
    },
    "load-error": { metrics: base, loadFailed: true },
  }
}

export const dashboardPreviews = /* @__PURE__ */ buildPreviews()
