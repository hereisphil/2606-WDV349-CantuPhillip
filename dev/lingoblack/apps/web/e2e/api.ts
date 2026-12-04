import { test as base, type Page } from "@playwright/test"
import type { CatalogCourse } from "@workspace/schemas/api/catalog"
import type { CourseSummary } from "@workspace/schemas/api/courses"
import { createProgress } from "@workspace/core/srs/progress"
import type { SubmitFeedbackRequest } from "@workspace/schemas/api/feedback"
import type { StudyHistoryData } from "@workspace/schemas/api/history"
import {
  DEFAULT_LEARNER_SETTINGS,
  type LearnerSettings,
} from "@workspace/schemas/api/settings"
import type { StudySession } from "@workspace/schemas/api/study"
import type { ReviewSubmission } from "@workspace/schemas/srs/review"
import { catalogPreviews } from "../src/routes/_catalog/-components/catalog-previews"
import { overviewPreviews } from "../src/routes/_catalog/-components/overview-previews"
import { spanishLearnSession } from "../src/routes/_session/-components/study-fixture"

/**
 * Stands in for `apps/api` in the browser: no D1, no Worker, no shared state.
 * Specs import `test` from here; `test.use({ api })` changes its answers.
 */

const hour = 60 * 60 * 1000
const hoursAgo = (hours: number): string =>
  new Date(Date.now() - hours * hour).toISOString()

/** The dashboard's four courses, with counts that exercise its states. */
const courses: CourseSummary[] = [
  {
    courseId: "spanish-core-1000",
    title: "Spanish Core 1000",
    learningLanguage: "es",
    answerLanguage: "en",
    dueCount: 16,
    newAvailable: 10,
    masteredCount: 52,
    learningCount: 148,
    unseenCount: 800,
    trickyCount: 4,
    lastReviewedAt: hoursAgo(2),
  },
  {
    courseId: "japanese-kana",
    title: "Japanese Hiragana & Katakana",
    learningLanguage: "ja",
    answerLanguage: "en",
    dueCount: 8,
    newAvailable: 5,
    masteredCount: 18,
    learningCount: 40,
    unseenCount: 34,
    trickyCount: 3,
    lastReviewedAt: hoursAgo(26),
  },
  {
    courseId: "french-travel-phrases",
    title: "French Travel Phrases",
    learningLanguage: "fr",
    answerLanguage: "en",
    dueCount: 0,
    newAvailable: 10,
    masteredCount: 20,
    learningCount: 30,
    unseenCount: 200,
    trickyCount: 0,
    lastReviewedAt: hoursAgo(72),
  },
  {
    courseId: "portuguese-essentials",
    title: "Portuguese Essentials",
    learningLanguage: "pt",
    answerLanguage: "en",
    dueCount: 0,
    newAvailable: 0,
    masteredCount: 10,
    learningCount: 30,
    unseenCount: 80,
    trickyCount: 0,
    lastReviewedAt: hoursAgo(24 * 14),
  },
]

/** A calendar date where the browser is, `daysAgo` days back, "YYYY-MM-DD". */
function localDaysAgo(daysAgo: number): string {
  const date = new Date()
  date.setDate(date.getDate() - daysAgo)
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${String(date.getFullYear())}-${month}-${day}`
}

/** A week with a goal day, partial days and a day off, oldest first. */
export function history(): StudyHistoryData {
  const words = [12, 50, 64, 31, 0, 55, 24]
  return {
    dailyGoal: 50,
    days: words.map((wordsStudied, index) => ({
      date: localDaysAgo(words.length - 1 - index),
      wordsStudied,
    })),
    daysOfStudy: 12,
    retentionPercent: 84,
    newWordsThisMonth: 142,
  }
}

/** Seven courses in two learning languages, so the Studying menu shows. */
export function manyCourses(): CourseSummary[] {
  return ["es", "es", "es", "de", "de", "de", "de"].map(
    (learningLanguage, index) => ({
      ...courses[0],
      courseId: `course-${index}`,
      title: `Course ${index}`,
      learningLanguage,
    })
  )
}

/** The stand-in's day of new words: the fixture's five. `apps/api` gives 10. */
const DAILY_WORDS = 5

const moreTerms = [
  ["agua", "water", "/ˈaɣwa/"],
  ["libro", "book", "/ˈliβɾo/"],
  ["perro", "dog", "/ˈpero/"],
  ["mesa", "table", "/ˈmesa/"],
  ["sol", "sun", "/sol/"],
  ["luna", "moon", "/ˈluna/"],
  ["pan", "bread", "/pan/"],
  ["leche", "milk", "/ˈletʃe/"],
  ["calle", "street", "/ˈkaʎe/"],
  ["tren", "train", "/tɾen/"],
] as const

/** Words 6 and on of Spanish Core 1000, new to the learner, for `moreWords`. */
function moreSpanishWords(count: number): StudySession["cards"] {
  return moreTerms.slice(0, count).map(([term, answer, phonetic]) => ({
    cardId: `es-${term}`,
    term,
    partOfSpeech: "noun",
    answers: [answer],
    phonetic,
    example: {
      text: `Me gusta: ${term}.`,
      translation: `I like it: ${answer}.`,
    },
    progress: createProgress(`es-${term}`, new Date()),
  }))
}

export type ApiStub = {
  /**
   * A learner with no courses yet. The dashboard starts empty and lists what
   * they add, by button or by a first saved review, as `apps/api` does.
   */
  newLearner?: boolean
  /** Replaces the published courses `GET /api/catalog` answers. */
  catalog?: CatalogCourse[]
  /** Answers `GET /api/catalog` with a server error. */
  catalogFail?: boolean
  /** Replaces the courses `GET /api/courses` answers. */
  courses?: CourseSummary[]
  /** Answers `GET /api/courses` with a server error. */
  coursesFail?: boolean
  /** Answers `GET /api/courses` with an HTML page and a 200, as staging once did (#165). */
  coursesHtml?: boolean
  /** Replaces what `GET /api/history` answers. */
  history?: Partial<StudyHistoryData>
  /** A review session has the Spanish words due, each answered right before, so any exercise can test them (#245). */
  reviewsDue?: boolean
  /**
   * Words after the fixture's five (#258). Learned words are remembered: a day is those five,
   * `extra` adds the next unseen ones, and `newLeft` counts the rest, as `apps/api` does.
   */
  moreWords?: number
  /** Answers `POST /api/reviews` with a server error. */
  reviewsFail?: boolean
  /** Answers `POST /api/feedback` with a server error. */
  feedbackFail?: boolean
  /** What `GET /api/settings` answers before any save. The defaults otherwise (#249). */
  settings?: Partial<LearnerSettings>
  /** Answers `PUT /api/settings` with a server error. */
  settingsFail?: boolean
  /** Starts signed out: `GET /api/auth/get-session` answers `null`. */
  signedOut?: boolean
  /** The session ends: `GET /api/courses` answers UNAUTHORIZED, as the API does. */
  sessionEnds?: boolean
  /**
   * Another learner signs in from another tab just before the first review
   * saves. The session is theirs from then on.
   */
  otherLearnerSignsIn?: boolean
  /** Refuses `POST /api/auth/sign-in/email` the way Better Auth does. */
  signInRefusal?: AuthRefusal
  /** Refuses `POST /api/auth/sign-up/email` the way Better Auth does. */
  signUpRefusal?: AuthRefusal
  /** Refuses `POST /api/auth/update-user`, the profile page's rename (#244). */
  renameRefusal?: AuthRefusal
  /** Refuses `POST /api/auth/change-password` (#244). */
  changePasswordRefusal?: AuthRefusal
}

/** A request the profile page sent to change the account (#244). */
export type AccountChange = { path: string; body: unknown }

/** A Better Auth refusal: its status and, when it sends one, its code. */
export type AuthRefusal = { status: number; code?: string }

/** Better Auth's body for a refusal. Its 429 carries a message and no code. */
function refusal({ status, code }: AuthRefusal): {
  status: number
  json: { message: string; code?: string }
} {
  return {
    status,
    json: { message: "Not shown to learners", ...(code && { code }) },
  }
}

/** Progress for a word learned a few days ago and due now: in review, so `pickExercise` may test it any way. */
const dueForReview = {
  state: "review",
  due: hoursAgo(1),
  lastReview: hoursAgo(73),
  stability: 3,
  stabilityFast: 3,
  difficulty: 5,
  reps: 3,
  lapses: 0,
  learningStep: 0,
  scheduledDays: 3,
} as const

/** The learner every spec is signed in as, unless it starts signed out. */
const learner = {
  id: "usr_e2e_01",
  name: "Ana",
  email: "ana@example.com",
  emailVerified: false,
  image: null,
  uiLocale: "en",
  createdAt: "2026-11-20T15:00:00.000Z",
  updatedAt: "2026-11-20T15:00:00.000Z",
}

/** Who signs in from another tab when `otherLearnerSignsIn` is set. */
const otherLearner = {
  ...learner,
  id: "usr_e2e_02",
  name: "Bea",
  email: "bea@example.com",
}

/** What Better Auth answers when it signs a learner in or up. */
const signedIn = { json: { token: "e2e-session-token", user: learner } }

/** `GET /api/auth/get-session` for a signed-in learner. */
const session = {
  json: {
    session: {
      id: "ses_e2e_01",
      userId: learner.id,
      token: "e2e-session-token",
    },
    user: learner,
  },
}

/** Answers every `/api/*` request the app makes. */
async function stubApi(
  page: Page,
  stub: ApiStub,
  reviews: ReviewSubmission[],
  learnerIds: (string | undefined)[],
  accountChanges: AccountChange[],
  feedback: SubmitFeedbackRequest[],
  sentSettings: LearnerSettings[]
): Promise<void> {
  const serverError = {
    status: 500,
    json: { error: { code: "INTERNAL_ERROR" } },
  }

  // Matched on the path, not a glob: Vite serves this repo's own modules
  // under URLs like /@fs/.../packages/schemas/src/api/courses.ts.
  const path = (pattern: RegExp) => (url: URL) => pattern.test(url.pathname)

  // Signing in or up changes what the session answers, as the real API does.
  let signedInNow = stub.signedOut !== true
  // Words with a saved review, for `moreWords`.
  const learned = new Set<string>()
  let current = learner

  // Saving changes what the next GET answers, as the real API does.
  let settings: LearnerSettings = {
    ...DEFAULT_LEARNER_SETTINGS,
    ...stub.settings,
  }

  // Which courses are on the dashboard. Adding one, or a first review, changes it.
  const published = stub.catalog ?? catalogPreviews.default.courses
  const added = new Set(
    stub.newLearner
      ? []
      : published
          .filter((course) => course.added)
          .map((course) => course.courseId)
  )

  /** A course just added: every word new, nothing to review yet. */
  const freshSummary = (course: CatalogCourse): CourseSummary => ({
    courseId: course.courseId,
    title: course.title,
    learningLanguage: course.learningLanguage,
    answerLanguage: course.answerLanguage,
    dueCount: 0,
    newAvailable: Math.min(settings.newWordsPerDay, course.wordCount),
    masteredCount: 0,
    learningCount: 0,
    unseenCount: course.wordCount,
    trickyCount: 0,
    lastReviewedAt: null,
  })
  // A lower new words a day lowers what each course offers, as the API does (#249).
  const dashboardCourses = (): CourseSummary[] =>
    stub.newLearner
      ? published
          .filter((course) => added.has(course.courseId))
          .map(freshSummary)
      : (stub.courses ?? courses).map((course) => ({
          ...course,
          newAvailable: Math.min(course.newAvailable, settings.newWordsPerDay),
        }))

  // Anything not stubbed below is a missing route, so a spec fails loudly.
  await page.route(path(/^\/api\//), (route) =>
    route.fulfill({ status: 404, json: { error: { code: "NOT_FOUND" } } })
  )
  await page.route(path(/^\/api\/courses$/), (route) => {
    if (stub.sessionEnds) {
      signedInNow = false
      return route.fulfill({
        status: 401,
        json: { error: { code: "UNAUTHORIZED" } },
      })
    }
    if (stub.coursesHtml) {
      return route.fulfill({
        contentType: "text/html",
        body: "<!doctype html><title>LingoBlack</title>",
      })
    }
    return route.fulfill(
      stub.coursesFail ? serverError : { json: { courses: dashboardCourses() } }
    )
  })
  // Public, like the real routes: a visitor gets the same courses, none added.
  await page.route(path(/^\/api\/catalog$/), (route) => {
    if (stub.catalogFail) return route.fulfill(serverError)
    return route.fulfill({
      json: {
        courses: published.map((course) => ({
          ...course,
          added: signedInNow && added.has(course.courseId),
        })),
      },
    })
  })
  await page.route(path(/^\/api\/catalog\/[^/]+$/), (route) => {
    const courseId = decodeURIComponent(
      new URL(route.request().url()).pathname.split("/").at(-1) ?? ""
    )
    const course = published.find((row) => row.courseId === courseId)
    if (course === undefined) {
      return route.fulfill({
        status: 404,
        json: { error: { code: "NOT_FOUND" } },
      })
    }
    // The preview's details and sample words, under this course's own fields.
    return route.fulfill({
      json: {
        ...overviewPreviews.visitor.course,
        ...course,
        added: signedInNow && added.has(courseId),
      },
    })
  })
  await page.route(path(/^\/api\/courses\/[^/]+\/enrollment$/), (route) => {
    if (!signedInNow) {
      return route.fulfill({
        status: 401,
        json: { error: { code: "UNAUTHORIZED" } },
      })
    }
    const courseId = decodeURIComponent(
      new URL(route.request().url()).pathname.split("/").at(-2) ?? ""
    )
    const adding = route.request().method() === "PUT"
    if (adding) added.add(courseId)
    else added.delete(courseId)
    return route.fulfill({
      json: {
        courseId,
        added: adding,
        addedAt: adding ? new Date().toISOString() : null,
      },
    })
  })
  await page.route(path(/^\/api\/history$/), (route) =>
    route.fulfill({ json: { ...history(), ...stub.history } })
  )
  await page.route(path(/^\/api\/courses\/[^/]+\/study$/), (route) => {
    const url = new URL(route.request().url())
    if (url.pathname !== "/api/courses/spanish-core-1000/study") {
      return route.fulfill({
        status: 404,
        json: { error: { code: "NOT_FOUND" } },
      })
    }
    const session = spanishLearnSession()
    const mode = url.searchParams.get("mode") ?? "review"
    if (mode === "review" && stub.reviewsDue === true) {
      return route.fulfill({
        json: {
          ...session,
          mode,
          cards: session.cards.map((card) => ({
            ...card,
            progress: { ...card.progress, ...dueForReview },
          })),
        },
      })
    }
    if (mode === "learn" && stub.moreWords !== undefined) {
      const words = [...session.cards, ...moreSpanishWords(stub.moreWords)]
      const unseen = words.filter((card) => !learned.has(card.cardId))
      const extra = Number(url.searchParams.get("extra") ?? 0)
      // Everything learned here was learned today.
      const today = Math.max(0, DAILY_WORDS - learned.size) + extra
      const cards = unseen.slice(0, today)
      return route.fulfill({
        json: { ...session, cards, newLeft: unseen.length - cards.length },
      })
    }
    // A new learner has words to learn and nothing yet to review or practice.
    return route.fulfill({
      json: mode === "learn" ? session : { ...session, mode, cards: [] },
    })
  })
  await page.route(path(/^\/api\/auth\/get-session$/), (route) =>
    route.fulfill(
      signedInNow
        ? {
            json: {
              session: { ...session.json.session, userId: current.id },
              user: current,
            },
          }
        : { json: null }
    )
  )
  await page.route(path(/^\/api\/auth\/sign-in\/email$/), (route) => {
    if (stub.signInRefusal) return route.fulfill(refusal(stub.signInRefusal))
    signedInNow = true
    return route.fulfill(signedIn)
  })
  await page.route(path(/^\/api\/auth\/sign-up\/email$/), (route) => {
    if (stub.signUpRefusal) return route.fulfill(refusal(stub.signUpRefusal))
    signedInNow = true
    return route.fulfill(signedIn)
  })
  // A rename changes the name the session answers, as the real API does.
  await page.route(path(/^\/api\/auth\/update-user$/), (route) => {
    const body = route.request().postDataJSON() as { name?: string }
    accountChanges.push({ path: "/update-user", body })
    if (stub.renameRefusal) return route.fulfill(refusal(stub.renameRefusal))
    current = { ...current, name: body.name ?? current.name }
    return route.fulfill({ json: { status: true } })
  })
  await page.route(path(/^\/api\/auth\/change-password$/), (route) => {
    accountChanges.push({
      path: "/change-password",
      body: route.request().postDataJSON(),
    })
    if (stub.changePasswordRefusal) {
      return route.fulfill(refusal(stub.changePasswordRefusal))
    }
    return route.fulfill({ json: { token: "e2e-new-token", user: current } })
  })
  await page.route(path(/^\/api\/auth\/sign-out$/), (route) => {
    signedInNow = false
    return route.fulfill({ json: { success: true } })
  })
  await page.route(path(/^\/api\/reviews$/), async (route) => {
    const body = route.request().postDataJSON() as {
      reviews: ReviewSubmission[]
      learnerId?: string
    }
    reviews.push(...body.reviews)
    learnerIds.push(body.learnerId)
    if (!stub.reviewsFail) {
      for (const review of body.reviews) learned.add(review.cardId)
    }
    if (stub.otherLearnerSignsIn) current = otherLearner
    // Made by someone else: the API saves none of them.
    if (body.learnerId !== undefined && body.learnerId !== current.id) {
      return route.fulfill({
        status: 401,
        json: { error: { code: "UNAUTHORIZED" } },
      })
    }
    // The fixture's study session is Spanish Core 1000: studying it adds it.
    if (body.reviews.length > 0) added.add("spanish-core-1000")
    await route.fulfill(
      stub.reviewsFail ? serverError : { json: { progress: [] } }
    )
  })
  await page.route(path(/^\/api\/settings$/), async (route) => {
    if (route.request().method() !== "PUT") {
      return route.fulfill({ json: settings })
    }
    const body = route.request().postDataJSON() as LearnerSettings
    sentSettings.push(body)
    if (stub.settingsFail) return route.fulfill(serverError)
    settings = body
    return route.fulfill({ json: settings })
  })
  await page.route(path(/^\/api\/feedback$/), async (route) => {
    feedback.push(route.request().postDataJSON() as SubmitFeedbackRequest)
    await route.fulfill(
      stub.feedbackFail
        ? serverError
        : { status: 201, json: { id: crypto.randomUUID() } }
    )
  })
}

export const test = base.extend<{
  /** What the API stand-in answers. Change it with `test.use({ api })`. */
  api: ApiStub
  /** Every review the page sent to `POST /api/reviews`, in order. */
  sentReviews: ReviewSubmission[]
  /** The `learnerId` each `POST /api/reviews` named, in order. */
  sentLearnerIds: (string | undefined)[]
  /** Every rename and password change the page sent, in order. */
  sentAccountChanges: AccountChange[]
  /** Every note the page sent to `POST /api/feedback`, in order. */
  sentFeedback: SubmitFeedbackRequest[]
  /** Every body the page sent to `PUT /api/settings`, in order (#249). */
  sentSettings: LearnerSettings[]
}>({
  api: [{}, { option: true }],
  // Playwright needs an object pattern first, even an empty one. `provide` is
  // Playwright's `use`, renamed because React's lint reserves that name.
  // eslint-disable-next-line no-empty-pattern
  sentReviews: async ({}, provide) => {
    await provide([])
  },
  // eslint-disable-next-line no-empty-pattern
  sentLearnerIds: async ({}, provide) => {
    await provide([])
  },
  // eslint-disable-next-line no-empty-pattern
  sentAccountChanges: async ({}, provide) => {
    await provide([])
  },
  // eslint-disable-next-line no-empty-pattern
  sentFeedback: async ({}, provide) => {
    await provide([])
  },
  // eslint-disable-next-line no-empty-pattern
  sentSettings: async ({}, provide) => {
    await provide([])
  },
  page: async (
    {
      page,
      api,
      sentReviews,
      sentLearnerIds,
      sentAccountChanges,
      sentFeedback,
      sentSettings,
    },
    provide
  ) => {
    await stubApi(
      page,
      api,
      sentReviews,
      sentLearnerIds,
      sentAccountChanges,
      sentFeedback,
      sentSettings
    )
    await provide(page)
  },
})

export { expect } from "@playwright/test"
