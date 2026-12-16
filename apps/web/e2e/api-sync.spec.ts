import type { Page } from "@playwright/test"
import { expect, history, test } from "./api"
import { openPractice } from "./study"

/**
 * Reviews save as they happen, retry safely and report failures (#112).
 * The API here is the stand-in in `api.ts`; `apps/api` tests the real one.
 */
const study = "/study/spanish-core-1000?mode=learn"
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/

/** Reveals the word on screen and picks a dock choice by its position. */
async function revealAndPick(page: Page, key: string): Promise<void> {
  await page.getByRole("button", { name: "Reveal answer" }).click()
  await expect(
    page.getByRole("group", { name: "Did you know it?" })
  ).toBeVisible()
  await page.keyboard.press(key)
}

// The mutation retries a server error three times, with backoff, first.
const afterRetries = { timeout: 15_000 }

test.describe("saving reviews", () => {
  test.skip(({ isMobile }) => isMobile, "Runs once, in the desktop project.")

  test("Each settled word is sent once, with its own id", async ({
    page,
    sentReviews,
    sentLearnerIds,
  }) => {
    await openPractice(page, study)
    await revealAndPick(page, "1") // gato: "No, I didn't"
    await revealAndPick(page, "3") // casa: "Yes, I knew it"

    await expect.poll(() => sentReviews.length).toBe(2)
    expect(sentReviews.map(({ cardId, outcome }) => [cardId, outcome])).toEqual(
      [
        ["es-gato", "missed"],
        ["es-casa", "got_it"],
      ]
    )
    for (const review of sentReviews) {
      expect(review.reviewId).toMatch(uuid)
      // Whole milliseconds: browser timers measure fractions, the API takes integers.
      expect(Number.isInteger(review.durationMs)).toBe(true)
    }
    expect(new Set(sentReviews.map((review) => review.reviewId)).size).toBe(2)
    // Each request names who made its reviews, so no other account saves them.
    expect(sentLearnerIds).toEqual(["usr_e2e_01", "usr_e2e_01"])
  })

  test("A dev preview never saves anything", async ({ page, sentReviews }) => {
    // This preview replays answered words through the reducer.
    await page.goto(`${study}&preview=midway`, { waitUntil: "networkidle" })
    await revealAndPick(page, "3")

    await expect(page.getByRole("alert")).toHaveCount(0)
    expect(sentReviews).toEqual([])
  })
})

test.describe("when another learner signs in from another tab", () => {
  test.skip(({ isMobile }) => isMobile, "Runs once, in the desktop project.")
  test.use({ api: { otherLearnerSignsIn: true } })

  test("The first learner's review is dropped, never retried or saved as theirs", async ({
    page,
    sentLearnerIds,
  }) => {
    await openPractice(page, study)
    await revealAndPick(page, "3")

    await expect.poll(() => sentLearnerIds).toEqual(["usr_e2e_01"])
    // As for any session that ends mid-visit: sign in, with nothing to retry.
    await expect(page).toHaveURL(/\/signin\?redirect=%2Fstudy/)
    await expect(page.getByRole("alert")).toHaveCount(0)
    expect(sentLearnerIds).toEqual(["usr_e2e_01"])
  })
})

test.describe("when saving fails", () => {
  test.skip(({ isMobile }) => isMobile, "Runs once, in the desktop project.")
  test.use({ api: { reviewsFail: true } })

  test("The learner is told, and Try again resends the same reviews", async ({
    page,
    sentReviews,
  }) => {
    await openPractice(page, study)
    await revealAndPick(page, "3")

    const notice = page.getByRole("alert")
    await expect(notice).toContainText(
      "Some answers didn't save yet.",
      afterRetries
    )
    // Studying goes on: the next word is already on screen.
    await expect(page.getByText("4 words left")).toBeVisible()

    const firstId = sentReviews[0]?.reviewId
    const tries = sentReviews.length
    await notice.getByRole("button", { name: "Try again" }).click()

    await expect.poll(() => sentReviews.length).toBeGreaterThan(tries)
    // The same review, under the same id, so the API counts it once.
    expect(new Set(sentReviews.map((review) => review.reviewId))).toEqual(
      new Set([firstId])
    )
  })
})

test.describe("when the courses cannot load", () => {
  test.skip(({ isMobile }) => isMobile, "Runs once, in the desktop project.")
  test.use({ api: { coursesFail: true } })

  test("The dashboard says so and offers to try again", async ({ page }) => {
    await page.goto("/dashboard")

    const error = page.getByRole("alert")
    await expect(error).toContainText(
      "We couldn't load your courses",
      afterRetries
    )
    await expect(error.getByRole("button", { name: "Try again" })).toBeVisible()
    await expect(page.locator("main h1")).toHaveText(
      /^Good (morning|afternoon|evening), Ana$/
    )
  })
})

test.describe("when the courses answer is not JSON", () => {
  test.skip(({ isMobile }) => isMobile, "Runs once, in the desktop project.")
  test.use({ api: { coursesHtml: true } })

  test("The dashboard shows its error state, reported as INVALID_RESPONSE", async ({
    page,
  }) => {
    const errors: string[] = []
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text())
    })
    await page.goto("/dashboard")

    await expect(page.getByRole("alert")).toContainText(
      "We couldn't load your courses",
      afterRetries
    )
    expect(errors.join("\n")).toContain("INVALID_RESPONSE")
    expect(errors.join("\n")).not.toContain("ZodError")
  })
})

test.describe("the dashboard's history", () => {
  test.skip(({ isMobile }) => isMobile, "Runs once, in the desktop project.")

  test.describe("with numbers of its own", () => {
    test.use({
      api: {
        history: {
          daysOfStudy: 9,
          retentionPercent: 73,
          newWordsThisMonth: 317,
        },
      },
    })

    test("Shows what the history route answers", async ({ page }) => {
      await page.goto("/dashboard", { waitUntil: "networkidle" })

      await expect(page.getByText("9 days of study")).toBeVisible()
      const progress = page.getByRole("region", { name: "Your progress" })
      await progress.locator("summary").click()
      await expect(progress.getByText("73%", { exact: true })).toBeVisible()
      await expect(progress.getByText("317", { exact: true })).toBeVisible()
    })
  })

  test.describe("with one word studied today", () => {
    // "word" agrees with the goal of 50, not with the 1 studied.
    test.use({
      api: {
        history: {
          days: history().days.map((day, index, days) => ({
            ...day,
            wordsStudied: index === days.length - 1 ? 1 : 0,
          })),
        },
      },
    })

    test("Counts it against the goal in the plural", async ({ page }) => {
      await page.goto("/dashboard", { waitUntil: "networkidle" })

      const week = page.getByRole("region", { name: "This week" })
      await expect(week).toContainText("1 of 50 words today")
      await expect(week.getByRole("list")).toContainText("1 of 50 words, today")
    })
  })

  test.describe("with words typed in their language (#147)", () => {
    test.use({
      api: {
        history: {
          spelling: [
            {
              learningLanguage: "es",
              checked: 20,
              exact: 15,
              slips: {
                letters: 1,
                accent: 4,
                case: 0,
                punctuation: 2,
                spacing: 0,
              },
            },
          ],
        },
      },
    })

    test("Shows spelling by language, with the slip made most", async ({
      page,
    }) => {
      await page.goto("/dashboard", { waitUntil: "networkidle" })
      const progress = page.getByRole("region", { name: "Your progress" })
      await progress.locator("summary").click()

      const table = progress.getByRole("table", {
        name: "Spelling in the last 30 days",
      })
      await expect(table.getByRole("row")).toHaveText([
        "LanguageWords typedWritten exactlyMost slips",
        "Spanish2075%Accents",
      ])
    })
  })

  test.describe("before any word is typed in its language", () => {
    test.use({ api: { history: { spelling: [] } } })

    test("Leaves out the spelling table", async ({ page }) => {
      await page.goto("/dashboard", { waitUntil: "networkidle" })
      const progress = page.getByRole("region", { name: "Your progress" })
      await progress.locator("summary").click()
      await expect(progress.getByText("Words in each course")).toBeVisible()
      await expect(
        progress.getByRole("table", { name: "Spelling in the last 30 days" })
      ).toHaveCount(0)
    })
  })

  test.describe("before any review of a word already met", () => {
    test.use({ api: { history: { retentionPercent: null, daysOfStudy: 0 } } })

    test("Leaves out reviews remembered and days of study", async ({
      page,
    }) => {
      await page.goto("/dashboard", { waitUntil: "networkidle" })

      await expect(page.getByText(/days? of study/)).toHaveCount(0)
      const progress = page.getByRole("region", { name: "Your progress" })
      await progress.locator("summary").click()
      // Open, so the missing number is not just hidden.
      await expect(progress.getByText("New words this month")).toBeVisible()
      await expect(progress).not.toContainText("Reviews remembered")
    })
  })
})
