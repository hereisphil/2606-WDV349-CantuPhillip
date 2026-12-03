import type { Locator, Page } from "@playwright/test"
import { expect, test } from "./api"

/**
 * "I already know it" on a new word (#158): it settles the word with no
 * test, saves it as `known`, and never shows for a word already studied.
 */
const study = "/study/spanish-core-1000?mode=learn"

function knownButton(page: Page): ReturnType<Page["getByRole"]> {
  return page.getByRole("button", { name: "I already know it" })
}

/** Where the learner types. It takes focus whenever a typing card appears (#239). */
function answerField(page: Page): Locator {
  return page.getByRole("textbox", { name: "Your answer" })
}

/** The prompt card, named by the session kind in its corner. */
function prompt(page: Page): ReturnType<Page["getByRole"]> {
  return page.getByRole("region", { name: "Learn new words" })
}

test.describe("I already know it", () => {
  test.skip(({ isMobile }) => isMobile, "Runs once, in the desktop project.")

  test("settles a new word and saves it as known", async ({
    page,
    sentReviews,
  }) => {
    await page.goto(study, { waitUntil: "networkidle" })
    await expect(prompt(page)).toContainText("gato")

    await knownButton(page).click()

    await expect(answerField(page)).toBeFocused()
    await expect(prompt(page)).not.toContainText("gato")
    await expect(page.getByText("4 words left")).toBeVisible()
    await expect.poll(() => sentReviews.length).toBe(1)
    expect(sentReviews.map(({ cardId, outcome }) => [cardId, outcome])).toEqual(
      [["es-gato", "known"]]
    )
  })

  test("is reachable with the keyboard, after Reveal", async ({ page }) => {
    await page.goto(study, { waitUntil: "networkidle" })
    await page.getByRole("button", { name: "Reveal answer" }).focus()

    await page.keyboard.press("Tab")
    await expect(knownButton(page)).toBeFocused()
    await page.keyboard.press("Enter")

    await expect(answerField(page)).toBeFocused()
    await expect(page.getByText("4 words left")).toBeVisible()
  })

  test("is not offered once the answer shows", async ({ page }) => {
    await page.goto(study, { waitUntil: "networkidle" })
    await page.getByRole("button", { name: "Reveal answer" }).click()

    await expect(
      page.getByRole("group", { name: "Did you know it?" })
    ).toBeVisible()
    await expect(knownButton(page)).toHaveCount(0)
  })

  test("is not offered for a word missed earlier in the session", async ({
    page,
  }) => {
    await page.goto(`${study}&preview=missed-word`, {
      waitUntil: "networkidle",
    })
    await expect(
      page.getByRole("button", { name: "Reveal answer" })
    ).toBeVisible()

    await expect(knownButton(page)).toHaveCount(0)
  })
})
