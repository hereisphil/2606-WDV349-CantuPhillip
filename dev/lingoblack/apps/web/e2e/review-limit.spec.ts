import type { Page } from "@playwright/test"
import { expect, test } from "./api"
import { openPractice } from "./study"

/**
 * The API's daily review limit (#231): quiet until close, a calm end when
 * reached, and never "Try again". `apps/api` tests the limit itself (#182).
 */
const study = "/study/spanish-core-1000?mode=learn"

async function revealAndPick(page: Page, key: string): Promise<void> {
  await page.getByRole("button", { name: "Reveal answer" }).click()
  await expect(
    page.getByRole("group", { name: "Did you know it?" })
  ).toBeVisible()
  await page.keyboard.press(key)
}

test.describe("reaching the daily limit mid-session", () => {
  test.skip(({ isMobile }) => isMobile, "Runs once, in the desktop project.")
  test.use({ api: { reviewLimitAfter: 1 } })

  test("Ends the session calmly, never with Try again", async ({
    page,
    sentReviews,
  }) => {
    await openPractice(page, study)
    await revealAndPick(page, "3")
    await revealAndPick(page, "3")

    const ended = page.getByRole("region", { name: "That's all for today" })
    await expect(ended).toBeVisible()
    await expect(ended).toContainText("You reached today's review limit.")
    await expect(ended).toContainText(
      /Studying opens again (today|tomorrow) at/
    )
    await expect(ended).toContainText("1 answer from this session is saved.")
    await expect(ended).toContainText("Your last answer isn't saved yet.")
    await expect(
      page.getByRole("link", { name: "Back to dashboard" })
    ).toBeVisible()

    await expect(page.getByText("Some answers didn't save yet.")).toHaveCount(0)
    await expect(page.getByRole("button", { name: "Try again" })).toHaveCount(0)
    // The session is over: no card and no dock to answer it with.
    await expect(
      page.getByRole("button", { name: "Reveal answer" })
    ).toHaveCount(0)
    await expect(
      page.getByRole("group", { name: "Did you know it?" })
    ).toHaveCount(0)

    // It waits for Retry-After (hours), so nothing is sent again meanwhile.
    const tries = sentReviews.length
    await page.waitForTimeout(1_500)
    expect(sentReviews).toHaveLength(tries)
  })
})

test.describe("the daily limit resets with the page open", () => {
  test.skip(({ isMobile }) => isMobile, "Runs once, in the desktop project.")
  test.use({ api: { reviewLimitAfter: 1, reviewLimitResetsAfter: 2 } })

  test("Saves the waiting answer, says so, and goes on when asked", async ({
    page,
    sentReviews,
  }) => {
    await openPractice(page, study)
    await revealAndPick(page, "3")
    await revealAndPick(page, "3")
    await expect(
      page.getByRole("region", { name: "That's all for today" })
    ).toBeVisible()

    // Not back to a word on its own: the panel says studying is open.
    const open = page.getByRole("region", { name: "Studying is open again" })
    await expect(open).toBeVisible({ timeout: 10_000 })
    await expect(open).toBeFocused()
    await expect(open).toContainText("Today's review limit has reset.")
    await expect(open).toContainText(
      "All 2 answers from this session are saved."
    )
    // The refused answer was sent again, with the same id.
    expect(sentReviews).toHaveLength(3)
    expect(sentReviews[2]?.reviewId).toBe(sentReviews[1]?.reviewId)
    await expect(
      page.getByRole("button", { name: "Reveal answer" })
    ).toHaveCount(0)
    await expect(
      page.getByRole("link", { name: "Back to dashboard" })
    ).toBeVisible()

    await page.keyboard.press("Enter")
    await expect(open).toHaveCount(0)
    await expect(
      page.getByRole("button", { name: "Reveal answer" })
    ).toBeVisible()
  })
})

test.describe("a short rate limit", () => {
  test.skip(({ isMobile }) => isMobile, "Runs once, in the desktop project.")
  test.use({ api: { reviewsBusyOnce: true } })

  test("Waits for Retry-After, then saves the same review, with no notice", async ({
    page,
    sentReviews,
  }) => {
    await openPractice(page, study)
    await revealAndPick(page, "3")

    await expect.poll(() => sentReviews.length).toBe(2)
    expect(new Set(sentReviews.map((review) => review.reviewId)).size).toBe(1)
    await expect(page.getByRole("alert")).toHaveCount(0)
    await expect(
      page.getByRole("region", { name: "That's all for today" })
    ).toHaveCount(0)
  })
})

test.describe("the dashboard", () => {
  test.skip(({ isMobile }) => isMobile, "Runs once, in the desktop project.")

  test("Says nothing about the limit while plenty is left", async ({
    page,
  }) => {
    await page.goto("/dashboard", { waitUntil: "networkidle" })
    await expect(
      page.getByRole("link", { name: /^Start review/ })
    ).toBeVisible()
    await expect(page.getByText(/left for today/)).toHaveCount(0)
  })

  test.describe("close to the limit", () => {
    test.use({
      api: { history: { reviewBudget: { remaining: 37, resetsAt: null } } },
    })

    test("Counts the answers left", async ({ page }) => {
      await page.goto("/dashboard", { waitUntil: "networkidle" })
      await expect(page.getByText("37 answers left for today.")).toBeVisible()
      await expect(
        page.getByRole("link", { name: /^Start review/ })
      ).toBeVisible()
    })
  })

  test.describe("at the limit", () => {
    test.use({ api: { limitResetsIn: 4_000 } })

    test("Turns studying off with a reason, then back on by itself", async ({
      page,
    }) => {
      await page.goto("/dashboard", { waitUntil: "networkidle" })

      await expect(page.getByText("That's all for today")).toBeVisible()
      await expect(
        page.getByRole("link", { name: /^Start review/ })
      ).toHaveCount(0)
      const review = page.getByRole("button", { name: /^Review 8 words/ })
      await expect(review).toBeDisabled()
      await expect(review).toHaveAccessibleDescription(
        /^Studying opens again (today|tomorrow) at/
      )

      // At the reset the page refetches and studying opens again.
      await expect(
        page.getByRole("link", { name: /^Start review/ })
      ).toBeVisible({ timeout: 10_000 })
      await expect(page.getByText("That's all for today")).toHaveCount(0)
    })
  })
})
