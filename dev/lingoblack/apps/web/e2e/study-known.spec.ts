import type { Locator, Page } from "@playwright/test"
import { expect, test } from "./api"
import { keepPracticeOrder, openPractice } from "./study"

/**
 * "I already know it" on a word being met (#158, #241): it settles the word with
 * no test, saves it as `known`, and skips its practice.
 */
const study = "/study/spanish-core-1000?mode=learn"

function knownButton(page: Page): Locator {
  return page.getByRole("button", { name: "I already know it" })
}

/** The prompt card, named by where the learner is in the session. */
function meetCard(page: Page, label: string): Locator {
  return page.getByRole("region", { name: label })
}

test.describe("I already know it", () => {
  test.skip(({ isMobile }) => isMobile, "Runs once, in the desktop project.")

  test("settles a new word, saves it as known, and skips its practice", async ({
    page,
    sentReviews,
  }) => {
    await keepPracticeOrder(page)
    await page.goto(study, { waitUntil: "networkidle" })
    await expect(meetCard(page, "New word 1 of 5")).toContainText("gato")

    await knownButton(page).click()

    await expect(meetCard(page, "New word 2 of 5")).toContainText("casa")
    await expect(page.getByText("4 words left")).toBeVisible()
    await expect.poll(() => sentReviews.length).toBe(1)
    expect(sentReviews.map(({ cardId, outcome }) => [cardId, outcome])).toEqual(
      [["es-gato", "known"]]
    )

    // Practice tests only the four words still to learn.
    for (let met = 2; met <= 5; met++) {
      await page.getByRole("button", { name: "Next", exact: true }).click()
    }
    const practice = meetCard(page, "Practice")
    for (const answer of ["house", "to eat", "fast", "how are you"]) {
      await expect(practice).not.toContainText("gato")
      await page.getByRole("textbox", { name: "Your answer" }).fill(answer)
      await page.keyboard.press("Enter")
      await page.keyboard.press("Enter")
    }
    await expect(page.getByRole("region", { name: "All done!" })).toBeVisible()
  })

  test("is reachable with the keyboard, and gives the next word focus", async ({
    page,
    sentReviews,
  }) => {
    await page.goto(study, { waitUntil: "networkidle" })
    await knownButton(page).focus()
    await page.keyboard.press("Enter")

    await expect(meetCard(page, "New word 2 of 5")).toBeFocused()
    await expect(page.getByText("4 words left")).toBeVisible()
    // Enter settles the word once, and does not also run Next.
    await expect.poll(() => sentReviews.length).toBe(1)
  })

  test("is not offered once the word is being practiced", async ({ page }) => {
    await openPractice(page, study)
    await expect(
      page.getByRole("button", { name: "Reveal answer" })
    ).toBeVisible()
    await expect(knownButton(page)).toHaveCount(0)
  })
})
