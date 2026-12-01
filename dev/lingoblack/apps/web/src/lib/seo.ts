/**
 * One metadata table for every public page (#212). Routes read it in `head`.
 * Titles and descriptions: `docs/seo.md`. Brand name never as a literal.
 */

import { BRAND } from "@workspace/schemas/brand"

/** Product name in titles and descriptions. Always read from here. */
export const BRAND_NAME = BRAND.name

/** Canonical host. Zone redirects send http and www here. */
export const SITE_ORIGIN = "https://lingoblack.com"

/** Display rules of thumb from `docs/seo.md`. Google may still rewrite. */
export const TITLE_MAX = 60
export const DESCRIPTION_MAX = 155

export type SeoEntry = {
  path: string
  title: string
  description: string
  indexable: boolean
}

/** What TanStack Router's route `head` option expects for meta and links. */
export type SeoHead = {
  meta: Array<
    | { title: string }
    | { name: string; content: string }
    | { property: string; content: string }
  >
  links?: Array<{ rel: string; href: string }>
}

/**
 * Fixed public paths. Course pages use {@link courseSeo}. Soft-404 screens use
 * {@link NOT_FOUND_SEO} and {@link COURSE_NOT_FOUND_SEO}.
 */
export const SEO_PAGES = {
  "/": {
    path: "/",
    // Trimmed from the plan's long form so it fits the 60-character display rule.
    title: `Learn Vocab with Mnemonics & Spaced Repetition · ${BRAND_NAME}`,
    description: `${BRAND_NAME} pairs every new word with a memory hook, then brings it back with spaced repetition before you forget. Browse courses, no account needed.`,
    indexable: true,
  },
  "/courses": {
    path: "/courses",
    title: `Vocabulary Courses with Mnemonics · ${BRAND_NAME}`,
    description:
      "Pick a vocabulary course and see its first words before you sign up. Every word comes with a mnemonic story and spaced repetition reviews.",
    indexable: true,
  },
  "/signin": {
    path: "/signin",
    title: `Sign In · ${BRAND_NAME}`,
    description: `Sign in to ${BRAND_NAME} to pick up your reviews where you left off.`,
    indexable: true,
  },
  "/signup": {
    path: "/signup",
    title: `Sign Up · ${BRAND_NAME}`,
    description: `Create a ${BRAND_NAME} account. Invite-only during the beta.`,
    indexable: false,
  },
  "/privacy": {
    path: "/privacy",
    title: `Privacy Policy · ${BRAND_NAME}`,
    description: `What ${BRAND_NAME} collects, why, who else sees it, and how to delete it. Written in plain language.`,
    indexable: true,
  },
  "/terms": {
    path: "/terms",
    title: `Terms of Service · ${BRAND_NAME}`,
    description: `The rules for using ${BRAND_NAME}, in plain language.`,
    indexable: true,
  },
  "/code-of-conduct": {
    path: "/code-of-conduct",
    title: `Community Code of Conduct · ${BRAND_NAME}`,
    description: `What kind of mnemonics are welcome on ${BRAND_NAME}, where the line is, and how to report one.`,
    indexable: true,
  },
  "/dashboard": {
    path: "/dashboard",
    title: `Dashboard · ${BRAND_NAME}`,
    description: `Your words to review and courses in ${BRAND_NAME}.`,
    indexable: false,
  },
  "/settings": {
    path: "/settings",
    title: `Settings · ${BRAND_NAME}`,
    description: `Learning preferences and account settings for ${BRAND_NAME}.`,
    indexable: false,
  },
  "/study": {
    path: "/study",
    title: `Study · ${BRAND_NAME}`,
    description: `Review and learn words in a ${BRAND_NAME} course.`,
    indexable: false,
  },
  "/about": {
    path: "/about",
    title: `About · ${BRAND_NAME}`,
    description: `Who builds ${BRAND_NAME} and why. This page is coming soon.`,
    indexable: false,
  },
  "/pricing": {
    path: "/pricing",
    title: `Pricing · ${BRAND_NAME}`,
    description: `${BRAND_NAME} pricing. This page is coming soon.`,
    indexable: false,
  },
  "/blog": {
    path: "/blog",
    title: `Blog · ${BRAND_NAME}`,
    description: `Guides on mnemonics and spaced repetition from ${BRAND_NAME}. This page is coming soon.`,
    indexable: false,
  },
  "/community": {
    path: "/community",
    title: `Community · ${BRAND_NAME}`,
    description: `The ${BRAND_NAME} community. This page is coming soon.`,
    indexable: false,
  },
  "/contact": {
    path: "/contact",
    title: `Contact · ${BRAND_NAME}`,
    description: `How to reach the ${BRAND_NAME} team. This page is coming soon.`,
    indexable: false,
  },
  "/alternatives/memrise": {
    path: "/alternatives/memrise",
    title: `A Memrise Alternative Built Around Mnemonics · ${BRAND_NAME}`,
    description: `Miss the mems from old Memrise? ${BRAND_NAME} puts a memory hook on every word and schedules reviews with FSRS. See what it has and what is coming.`,
    indexable: true,
  },
  "/alternatives/anki": {
    path: "/alternatives/anki",
    title: `An Anki Alternative for Language Learners · ${BRAND_NAME}`,
    description: `${BRAND_NAME} uses FSRS, the scheduler Anki users know, with courses and mnemonics ready to study in the browser. No decks to build, no settings to tune.`,
    indexable: true,
  },
  "/blog/how-to-remember-spanish-words": {
    path: "/blog/how-to-remember-spanish-words",
    title: `How to Remember Spanish Words · ${BRAND_NAME}`,
    description:
      "Why Spanish words slip away, and how a mnemonic story plus spaced repetition makes them stay. With worked examples from the Spanish Starter course.",
    indexable: true,
  },
  "/blog/how-to-remember-french-words": {
    path: "/blog/how-to-remember-french-words",
    title: `How to Remember French Words · ${BRAND_NAME}`,
    description:
      "Why French words slip away, and how a mnemonic story plus spaced repetition makes them stay. With worked examples from the French Starter course.",
    indexable: true,
  },
  "/blog/fsrs-explained": {
    path: "/blog/fsrs-explained",
    title: `FSRS Explained: When to Review So It Sticks · ${BRAND_NAME}`,
    description: `What the FSRS algorithm is, how it decides when a word comes back, and why ${BRAND_NAME} uses it instead of a fixed review schedule.`,
    indexable: true,
  },
} as const satisfies Record<string, SeoEntry>

export type SeoPath = keyof typeof SEO_PAGES

export const NOT_FOUND_SEO: SeoEntry = {
  path: "",
  title: `Page Not Found · ${BRAND_NAME}`,
  description: "Nothing here. Your words are waiting.",
  indexable: false,
}

export const COURSE_NOT_FOUND_SEO: SeoEntry = {
  path: "",
  title: `Course Not Found · ${BRAND_NAME}`,
  description: "That course may have been removed, or the link is out of date.",
  indexable: false,
}

const COURSE_DESC_TAIL =
  "words, each with a mnemonic and spaced repetition reviews."

export type CourseSeoInput = {
  courseId: string
  title: string
  /** Display language, e.g. "French" or "Spanish". */
  language: string
  description: string
  wordCount: number
}

/** Course overview metadata. Fills the template in `docs/seo.md`. */
export function courseSeo(course: CourseSeoInput): SeoEntry {
  const path = `/courses/${course.courseId}`
  // "Vocab" keeps typical starter titles within TITLE_MAX.
  const title = `${course.title}: ${course.language} Vocab with Mnemonics · ${BRAND_NAME}`
  const tail = `${course.wordCount} ${COURSE_DESC_TAIL}`
  const withTail = `${course.description} ${tail}`
  let description = withTail
  if (withTail.length > DESCRIPTION_MAX) {
    description =
      course.description.length <= DESCRIPTION_MAX
        ? course.description
        : course.description.slice(0, DESCRIPTION_MAX)
  }
  return { path, title, description, indexable: true }
}

/** English display name for a BCP 47 tag. SEO copy is English until i18n ships. */
export function languageLabel(tag: string): string {
  return new Intl.DisplayNames("en", { type: "language" }).of(tag) ?? tag
}

/** Signed-in study screen: same copy as `/study`, path includes the course. */
export function studySeo(courseId: string): SeoEntry {
  return { ...SEO_PAGES["/study"], path: `/study/${courseId}` }
}

/** Look up a fixed page. Throws if the path is not in the table. */
export function getSeo(path: SeoPath): SeoEntry {
  return SEO_PAGES[path]
}

/** Absolute canonical with no query string. Empty path skips the link. */
export function canonicalUrl(path: string): string | undefined {
  if (path.length === 0) return undefined
  const normalized = path.startsWith("/") ? path : `/${path}`
  if (normalized === "/") return SITE_ORIGIN + "/"
  return `${SITE_ORIGIN}${normalized.replace(/\/+$/, "")}`
}

/** Turn a table entry into the object TanStack Router's `head` expects. */
export function seoHead(entry: SeoEntry): SeoHead {
  const canonical = canonicalUrl(entry.path)
  const meta: SeoHead["meta"] = [
    { title: entry.title },
    { name: "description", content: entry.description },
    { property: "og:title", content: entry.title },
    { property: "og:description", content: entry.description },
  ]
  if (canonical !== undefined) {
    meta.push({ property: "og:url", content: canonical })
  }
  if (!entry.indexable) {
    meta.push({ name: "robots", content: "noindex" })
  }
  const links =
    canonical === undefined
      ? undefined
      : [{ rel: "canonical", href: canonical }]
  return links === undefined ? { meta } : { meta, links }
}
