import type { Locator, Page } from "@playwright/test"
import type { CourseSummary } from "@workspace/schemas/api/courses"
import { expect, test } from "./api"
import { keepPracticeOrder, meetWords } from "./study"

/**
 * Learning past today's new words from the summary, without touching the
 * address (#258). The stand-in's day is the fixture's five words.
 */
const study = "/study/spanish-core-1000?mode=learn"

function learnMore(page: Page): Locator {
  return page.getByRole("link", { name: /^Learn \d+ more new words?$/ })
}

function borderColor(link: Locator): Promise<string> {
  return link.evaluate((node) => getComputedStyle(node).borderTopColor)
}

/** Meets the batch, then answers every practice card "Yes, I knew it". */
async function learnBatch(page: Page, words: number): Promise<void> {
  await meetWords(page)
  for (let word = 0; word < words; word += 1) {
    await page.getByRole("button", { name: "Reveal answer" }).click()
    await expect(
      page.getByRole("group", { name: "Did you know it?" })
    ).toBeVisible()
    await page.keyboard.press("3")
  }
  await expect(page.getByRole("region", { name: "All done!" })).toBeVisible()
}

test.describe("learn more today", () => {
  test.skip(({ isMobile }) => isMobile, "Runs once, in the desktop project.")
  test.use({ api: { moreWords: 7 } })

  test("Learn 5 more starts at the next unseen word, until none are left", async ({
    page,
    sentReviews,
  }) => {
    await keepPracticeOrder(page)
    await page.goto(study, { waitUntil: "networkidle" })
    await learnBatch(page, 5)

    await expect(
      page.getByText("You've met today's new words.", { exact: false })
    ).toBeVisible()
    // Back to the dashboard stays the main action.
    await expect(
      page.getByRole("link", { name: "Back to dashboard" })
    ).toBeVisible()
    await expect(learnMore(page)).toHaveText("Learn 5 more new words")
    await expect(learnMore(page)).not.toHaveAttribute("aria-disabled", "true")
    await learnMore(page).click()

    await expect(page).toHaveURL(/[?&]extra=5/)
    await expect(
      page.getByRole("region", { name: "New word 1 of 5" })
    ).toContainText("agua")
    await learnBatch(page, 5)

    // Two words are left: the same address again, with the next words.
    await expect(learnMore(page)).toHaveText("Learn 2 more new words")
    await expect(learnMore(page)).not.toHaveAttribute("aria-disabled", "true")
    await learnMore(page).click()
    await expect(
      page.getByRole("region", { name: "New word 1 of 2" })
    ).toContainText("luna")
    await learnBatch(page, 2)

    // Every word is learned: nothing more to offer.
    await expect(learnMore(page)).toHaveCount(0)
    await expect(
      page.getByText("You've met today's new words.", { exact: false })
    ).toHaveCount(0)
    // Each word was saved once, the first time it was learned.
    await expect.poll(() => sentReviews.length).toBe(12)
    expect(new Set(sentReviews.map((review) => review.cardId)).size).toBe(12)
  })
})

test.describe("learn more today, after a review", () => {
  test.skip(({ isMobile }) => isMobile, "Runs once, in the desktop project.")
  test.use({ api: { reviewsDue: true } })

  test("a review session's summary offers no new words, even with some left", async ({
    page,
  }) => {
    // The preview says 40 words are left; only a learn session offers them.
    await page.goto(
      "/study/spanish-core-1000?mode=review&preview=complete-learn-more",
      { waitUntil: "networkidle" }
    )
    await expect(page.getByRole("region", { name: "All done!" })).toBeVisible()
    await expect(learnMore(page)).toHaveCount(0)
  })
})

test.describe("learn more today, with a course that has no more words", () => {
  test.skip(({ isMobile }) => isMobile, "Runs once, in the desktop project.")
  test.use({ api: { moreWords: 0 } })

  test("the summary of the last words has no Learn more", async ({ page }) => {
    await keepPracticeOrder(page)
    await page.goto(study, { waitUntil: "networkidle" })
    await learnBatch(page, 5)

    await expect(learnMore(page)).toHaveCount(0)
  })
})

/** A course with nothing due and today's new words used up. */
const allDone: CourseSummary = {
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
  lastReviewedAt: new Date().toISOString(),
  nextReviewAt: null,
}

/** The hero's course: something to review, so it is never the one All done. */
const reviewing: CourseSummary = {
  ...allDone,
  courseId: "spanish-core-1000",
  title: "Spanish Core 1000",
  learningLanguage: "es",
  dueCount: 12,
}

test.describe("learn more today, on the dashboard", () => {
  test.skip(({ isMobile }) => isMobile, "Runs once, in the desktop project.")
  test.use({
    api: {
      courses: [
        reviewing,
        allDone,
        // Every word started: Finished, and nothing more to learn (#179).
        {
          ...allDone,
          courseId: "french-travel-phrases",
          title: "French Travel Phrases",
          learningLanguage: "fr",
          masteredCount: 40,
          learningCount: 60,
          unseenCount: 0,
        },
        // Fewer to review than the hero's course, so its row has a Review button.
        {
          ...reviewing,
          courseId: "japanese-kana",
          title: "Japanese Kana",
          learningLanguage: "ja",
          dueCount: 3,
        },
      ],
    },
  })

  test("an All done course offers 5 more, quietly; a finished one doesn't", async ({
    page,
  }) => {
    await page.goto("/dashboard", { waitUntil: "networkidle" })
    const list = page.getByRole("region", { name: "Your other courses" })

    const more = list.getByRole("link", {
      name: "Learn 5 more new words in Portuguese Essentials",
    })
    await expect(more).toHaveText("Learn 5 more")
    await expect(more).toHaveAttribute(
      "href",
      "/study/portuguese-essentials?mode=learn&extra=5"
    )
    // Quieter than a row's Review: it does not share that button's border.
    const review = list.getByRole("link", {
      name: "Review 3 words in Japanese Kana",
    })
    expect(await borderColor(more)).not.toBe(await borderColor(review))
    await expect(list.getByRole("link", { name: /more new word/ })).toHaveCount(
      1
    )
    await expect(list.getByText("All done")).toHaveCount(1)
    await expect(list.getByText("Finished")).toHaveCount(1)
    // The hero's main action stays the review.
    await expect(
      page.getByRole("link", { name: /^Start review/ })
    ).toBeVisible()
  })
})
