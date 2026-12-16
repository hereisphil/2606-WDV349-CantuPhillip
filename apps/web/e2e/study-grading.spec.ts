import type { Locator, Page } from "@playwright/test"
import { expect, test } from "./api"
import { openPractice } from "./study"

/**
 * Grading settings (#133): the dock follows the learner's saved mode, names
 * and review goal, and the outcome they pick is what the session sends.
 */
const study = "/study/spanish-core-1000?mode=learn"

const dock = (page: Page, name: string): Locator =>
  page.getByRole("group", { name })

/** Choice names, each maybe followed by when the word comes back. */
async function expectChoices(group: Locator, names: string[]): Promise<void> {
  const buttons = group.getByRole("button")
  await expect(buttons).toHaveCount(names.length)
  for (const [index, name] of names.entries()) {
    await expect(buttons.nth(index)).toHaveAccessibleName(
      new RegExp(`^${name}(\\s*,\\s*Back .+)?$`)
    )
  }
}

async function answer(page: Page, text: string): Promise<void> {
  await page.getByRole("textbox", { name: "Your answer" }).fill(text)
  await page.getByRole("button", { name: "Submit" }).click()
}

test.describe("grading settings in a session", () => {
  test.skip(({ isMobile }) => isMobile, "Runs once, in the desktop project.")

  test.describe("simple", () => {
    test.use({ api: { settings: { gradingMode: "simple" } } })

    test("a correct answer has one choice, Got it, which Enter sends", async ({
      page,
      sentReviews,
    }) => {
      await openPractice(page, study)
      await answer(page, "cat")

      await expectChoices(dock(page, "How did it go?"), ["Got it"])
      await page.keyboard.press("Enter")
      await expect
        .poll(() => sentReviews.map((r) => r.outcome))
        .toEqual(["got_it"])
    })

    test("a reveal asks only whether the learner knew it", async ({ page }) => {
      await openPractice(page, study)
      await page.getByRole("button", { name: "Reveal answer" }).click()

      await expectChoices(dock(page, "Did you know it?"), [
        "No, I didn't",
        "Yes, I knew it",
      ])
    })
  })

  test.describe("detailed", () => {
    test.use({ api: { settings: { gradingMode: "full" } } })

    test("a wrong answer still offers all four, and the learner's pick is sent", async ({
      page,
      sentReviews,
    }) => {
      await openPractice(page, study)
      await answer(page, "banana")

      await expectChoices(dock(page, "How well did you know it?"), [
        "Missed it",
        "Hard to recall",
        "Got it",
        "Easy",
      ])
      await page.keyboard.press("2")
      await expect
        .poll(() => sentReviews.map((r) => r.outcome))
        .toEqual(["tough"])
    })
  })

  test.describe("with FSRS names", () => {
    test.use({ api: { settings: { showFsrsNames: true } } })

    test("the buttons read Again, Hard, Good and Easy", async ({ page }) => {
      await openPractice(page, study)
      await page.getByRole("button", { name: "Reveal answer" }).click()

      await expectChoices(dock(page, "Did you know it?"), [
        "Again",
        "Hard",
        "Good",
        "Easy",
      ])
    })
  })

  test.describe("the exam review goal", () => {
    test.use({ api: { settings: { desiredRetention: 0.95 } } })

    test("a new word known on reveal comes back within hours, not days", async ({
      page,
    }) => {
      await openPractice(page, study)
      await page.getByRole("button", { name: "Reveal answer" }).click()

      await expect(
        dock(page, "Did you know it?")
          .getByRole("button", { name: /^Yes, I knew it/ })
          .getByText(/^Back in \d+ hours?$/)
      ).toBeVisible()
    })
  })
})
