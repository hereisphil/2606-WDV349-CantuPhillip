import type { Page } from "@playwright/test"
import type { CourseSummary } from "@workspace/schemas/api/courses"
import { dashboardPreviews } from "../src/routes/_app/-components/dashboard-previews"
import { expect, test } from "./api"

/**
 * A finished course (#179): every word started. The dashboard says so, keeps
 * the reviews, and invites the next course in the language without pushing.
 */
const [seeded] = dashboardPreviews.finished.metrics.courses
const finished: CourseSummary = { ...seeded!, answerLanguage: "en" }
const catalog = dashboardPreviews.finished.catalog ?? []
const hero = "section[aria-labelledby=study-hero-heading]"

/** Every `GET /api/catalog` the page sends. */
function catalogRequests(page: Page): string[] {
  const seen: string[] = []
  page.on("request", (request) => {
    if (new URL(request.url()).pathname === "/api/catalog") {
      seen.push(request.url())
    }
  })
  return seen
}

test.describe("a finished course with nothing to review", () => {
  test.use({ api: { courses: [finished], catalog } })

  test("celebrates, says when the next review comes, and suggests the course that follows", async ({
    page,
  }) => {
    await page.goto("/dashboard")

    const section = page.locator(hero)
    await expect(section).toContainText("You finished this course!")
    await expect(section).toContainText(
      /Your next review is (today|tomorrow) at/
    )
    await expect(section).toContainText("640 of 1,000 words learned")
    await expect(section).toContainText("Ready for more Spanish?")
    await expect(section).toContainText("Try Spanish at the Table next.")

    const next = page.getByRole("link", {
      name: "See the next course, Spanish at the Table",
    })
    await expect(next).toHaveAttribute("href", "/courses/spanish-at-the-table")
    // No amber button: the right next step may be to stop.
    await expect(page.getByRole("link", { name: /Start review/ })).toHaveCount(
      0
    )

    // The way on stays on the first screen, phone included.
    const box = await next.boundingBox()
    const height = page.viewportSize()?.height ?? 0
    expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThanOrEqual(height)
  })

  test("Not now sets the suggestion aside for good, and nothing else changes", async ({
    page,
  }) => {
    await page.goto("/dashboard")
    await page
      .getByRole("button", { name: "Not now, hide this suggestion" })
      .click()

    await expect(page.getByText("Ready for more Spanish?")).toHaveCount(0)
    await expect(page.getByText("You finished this course!")).toBeFocused()

    await page.reload()
    await expect(page.getByText("You finished this course!")).toBeVisible()
    await expect(page.getByText("Ready for more Spanish?")).toHaveCount(0)
    await expect(
      page.getByRole("link", {
        name: "See the next course, Spanish at the Table",
      })
    ).toHaveCount(0)
  })
})

test.describe("a finished course with reviews waiting", () => {
  test.use({ api: { courses: [{ ...finished, dueCount: 24 }], catalog } })

  test("keeps Start review as the main action and says the course is finished", async ({
    page,
  }) => {
    await page.goto("/dashboard")

    const section = page.locator(hero)
    await expect(
      page.getByRole("link", {
        name: "Start review, 24 words in Spanish Core 1000",
      })
    ).toHaveAttribute("href", "/study/spanish-core-1000?mode=review")
    await expect(section).toContainText("You finished this course!")
    await expect(section).not.toContainText("Ready for more Spanish?")
  })
})

test.describe("no next course in the catalog", () => {
  test.use({
    api: {
      courses: [finished],
      catalog: dashboardPreviews["finished-no-next"].catalog ?? [],
    },
  })

  test("offers every course when the language has nothing else", async ({
    page,
  }) => {
    await page.goto("/dashboard")

    await expect(
      page.getByRole("link", { name: "Find another course" })
    ).toHaveAttribute("href", "/courses")
    await expect(page.getByText("Ready for more Spanish?")).toHaveCount(0)
  })
})

test.describe("the catalog fails", () => {
  test.use({ api: { courses: [finished], catalogFail: true } })

  test("links the language's courses instead, and the dashboard still loads", async ({
    page,
  }) => {
    await page.goto("/dashboard")

    await expect(page.getByText("You finished this course!")).toBeVisible()
    await expect(
      page.getByRole("link", { name: "Find more Spanish courses" })
    ).toHaveAttribute("href", "/courses?language=es")
  })
})

test.describe("no course finished", () => {
  test("never asks for the catalog", async ({ page }) => {
    const requests = catalogRequests(page)
    await page.goto("/dashboard", { waitUntil: "networkidle" })

    await expect(page.locator(hero)).toBeVisible()
    expect(requests).toEqual([])
  })
})
