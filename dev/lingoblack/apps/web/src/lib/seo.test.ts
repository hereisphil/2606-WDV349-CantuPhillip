import { describe, expect, it } from "vitest"

import {
  BRAND_NAME,
  COURSE_NOT_FOUND_SEO,
  DESCRIPTION_MAX,
  NOT_FOUND_SEO,
  SEO_PAGES,
  SITE_ORIGIN,
  TITLE_MAX,
  canonicalUrl,
  courseSeo,
  getSeo,
  languageLabel,
  seoHead,
  studySeo,
  type SeoEntry,
} from "./seo"

/** Leaf paths the web app serves today. Each must have a table entry. */
const REQUIRED_PATHS = [
  "/",
  "/courses",
  "/signin",
  "/signup",
  "/privacy",
  "/terms",
  "/code-of-conduct",
  "/dashboard",
  "/settings",
  "/study",
  "/about",
  "/pricing",
  "/blog",
  "/community",
  "/contact",
] as const

function entries(): SeoEntry[] {
  return [...Object.values(SEO_PAGES), NOT_FOUND_SEO, COURSE_NOT_FOUND_SEO]
}

describe("SEO_PAGES", () => {
  it("has an entry for every public route that exists today", () => {
    for (const path of REQUIRED_PATHS) {
      expect(SEO_PAGES[path], path).toBeDefined()
      expect(SEO_PAGES[path].path).toBe(path)
    }
  })

  it("gives every entry its own title and description", () => {
    const titles = entries().map((entry) => entry.title)
    const descriptions = entries().map((entry) => entry.description)
    expect(new Set(titles).size).toBe(titles.length)
    expect(new Set(descriptions).size).toBe(descriptions.length)
  })

  it("keeps titles and descriptions within the display limits", () => {
    for (const entry of entries()) {
      expect(
        entry.title.length,
        `${entry.path || entry.title} title`
      ).toBeLessThanOrEqual(TITLE_MAX)
      expect(
        entry.description.length,
        `${entry.path || entry.title} description`
      ).toBeLessThanOrEqual(DESCRIPTION_MAX)
    }
  })

  it("never uses a U+2014 dash in customer-facing copy", () => {
    const emDash = String.fromCharCode(0x2014)
    for (const entry of entries()) {
      expect(entry.title.includes(emDash)).toBe(false)
      expect(entry.description.includes(emDash)).toBe(false)
    }
  })

  it("puts the brand name in every title", () => {
    for (const entry of entries()) {
      expect(entry.title).toContain(BRAND_NAME)
    }
  })
})

describe("courseSeo", () => {
  it("fills the course template under the length limits", () => {
    const french = courseSeo({
      courseId: "french-starter",
      title: "French Starter",
      language: "French",
      description:
        "Your first French words: people, food, home, getting around, and the verbs to use them.",
      wordCount: 128,
    })
    expect(french.path).toBe("/courses/french-starter")
    expect(french.indexable).toBe(true)
    expect(french.title).toContain("French")
    expect(french.title).toContain(BRAND_NAME)
    expect(french.title.length).toBeLessThanOrEqual(TITLE_MAX)
    expect(french.description).toContain("128")
    expect(french.description.length).toBeLessThanOrEqual(DESCRIPTION_MAX)
  })

  it("drops the word-count sentence when the course description is long", () => {
    const long =
      "A long course description that already fills most of the snippet budget on its own, so the template must not append more."
    const entry = courseSeo({
      courseId: "long-course",
      title: "Long Course",
      language: "Spanish",
      description: long,
      wordCount: 500,
    })
    expect(entry.description).toBe(long)
    expect(entry.description).not.toContain("500 words")
  })
})

describe("helpers", () => {
  it("builds absolute canonicals with no query string", () => {
    expect(canonicalUrl("/")).toBe(`${SITE_ORIGIN}/`)
    expect(canonicalUrl("/courses")).toBe(`${SITE_ORIGIN}/courses`)
    expect(canonicalUrl("")).toBeUndefined()
  })

  it("names languages in English for SEO copy", () => {
    expect(languageLabel("fr")).toBe("French")
    expect(languageLabel("es")).toBe("Spanish")
  })

  it("copies study metadata onto a course-specific path", () => {
    const entry = studySeo("french-starter")
    expect(entry.path).toBe("/study/french-starter")
    expect(entry.indexable).toBe(false)
    expect(entry.title).toBe(getSeo("/study").title)
  })

  it("returns a TanStack head object with noindex when asked", () => {
    const head = seoHead(getSeo("/dashboard"))
    expect(head.meta).toContainEqual({ title: getSeo("/dashboard").title })
    expect(head.meta).toContainEqual({ name: "robots", content: "noindex" })
    expect(head.links).toEqual([
      { rel: "canonical", href: `${SITE_ORIGIN}/dashboard` },
    ])
  })

  it("omits canonical and og:url when the path is empty", () => {
    const head = seoHead(NOT_FOUND_SEO)
    expect(head.links).toBeUndefined()
    expect(
      head.meta.some((tag) => "property" in tag && tag.property === "og:url")
    ).toBe(false)
  })
})
