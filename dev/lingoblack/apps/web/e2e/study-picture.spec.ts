import type { Locator, Page } from "@playwright/test"
import { expect, test } from "./api"

/**
 * Picture cards for learners (#248): a picture of the meaning, served from LingoBlack's own origin,
 * flipped and rated like any review. study-exercises.spec.ts covers the card's two faces (#245).
 */
const preview = "/study/spanish-core-1000?mode=learn&preview=picture"
const review = "/study/spanish-core-1000?mode=review"

declare global {
  interface Window {
    spoken: string[]
  }
}

/** Records what the app says aloud, with a Spanish voice, before the app loads. */
async function fakeSpeech(page: Page): Promise<void> {
  await page.addInitScript(() => {
    window.spoken = []
    Object.defineProperty(window, "speechSynthesis", {
      value: Object.assign(new EventTarget(), {
        getVoices: () => [{ lang: "es-ES" }],
        speak(utterance: SpeechSynthesisUtterance) {
          window.spoken.push(utterance.text)
          utterance.dispatchEvent(new Event("start"))
        },
        cancel() {},
      }),
    })
  }, undefined)
}

/** Every review card with a picture comes up as one: picture is the last exercise offered. */
async function pickPicture(page: Page): Promise<void> {
  await page.addInitScript(() => {
    Math.random = () => 1 - Number.EPSILON
  })
}

const card = (page: Page): Locator =>
  page.getByRole("region", { name: /^(Learn new words|Review|Practice)/ })
const picture = (page: Page, name: string): Locator =>
  card(page).getByRole("img", { name })
const flipButton = (page: Page): Locator =>
  page.getByRole("button", { name: "Show answer" })
const dock = (page: Page): Locator =>
  page.getByRole("group", { name: "Did you know it?" })
const defaultChoice = (page: Page): Locator =>
  dock(page).locator('[aria-keyshortcuts^="Enter"]')

/** Whether the browser drew the picture: a missing file is a broken image with no size. */
const loaded = (image: Locator): Promise<boolean> =>
  image.evaluate((element) => {
    const img = element as HTMLImageElement
    return img.complete && img.naturalWidth > 0
  })

test.describe("picture card", () => {
  test("The front is the picture alone, from LingoBlack's own origin, and says nothing", async ({
    page,
  }) => {
    await fakeSpeech(page)
    await page.goto(preview, { waitUntil: "networkidle" })

    const house = picture(page, "A house")
    await expect(house).toBeVisible()
    expect(await loaded(house)).toBe(true)
    expect(await house.getAttribute("src")).toBe("/meaning-pictures/house.svg")
    // No caption: neither the word nor its meaning is on the front.
    await expect(card(page)).not.toContainText("casa")
    await expect(card(page)).not.toContainText("house")
    await expect(card(page)).toContainText("What's this in Spanish?")
    // The word's sound would give it away, so it waits for the flip.
    expect(await page.evaluate(() => window.spoken)).toEqual([])

    await flipButton(page).click()

    await expect(card(page)).toContainText("casa")
    await expect(page.getByText("house", { exact: true })).toBeVisible()
    await expect(
      page.getByRole("button", { name: "Play pronunciation" })
    ).toBeVisible()
    await expect
      .poll(() => page.evaluate(() => window.spoken))
      .toEqual(["casa"])
  })

  test("Space flips the card, like Show answer and Enter", async ({ page }) => {
    await page.goto(preview, { waitUntil: "networkidle" })
    await expect(flipButton(page)).toBeVisible()

    await page.keyboard.press("Space")

    await expect(card(page)).toContainText("casa")
    await expect(flipButton(page)).toHaveCount(0)
  })
})

test.describe("picture card in a review session", () => {
  test.skip(({ isMobile }) => isMobile, "Runs once, in the desktop project.")
  test.use({ api: { reviewsDue: true } })

  test("A slow think suggests a lower rating, any rating can be picked, and it saves like any review", async ({
    page,
    sentReviews,
  }) => {
    await page.clock.install()
    await pickPicture(page)
    await page.goto(review, { waitUntil: "networkidle" })

    const cat = picture(page, "A cat")
    await expect(cat).toBeVisible()
    expect(await loaded(cat)).toBe(true)
    await expect(card(page)).not.toContainText("gato")

    await page.clock.runFor(8_000)
    await flipButton(page).click()
    await expect(card(page)).toContainText("gato")
    await expect(defaultChoice(page)).toContainText("I think so")
    // The learner knew it after all.
    await dock(page)
      .getByRole("button", { name: /^Yes, easily/ })
      .click()

    await expect.poll(() => sentReviews.length).toBe(1)
    expect(sentReviews[0]).toMatchObject({
      cardId: "es-gato",
      outcome: "easy",
      exercise: "picture-flip",
    })
    expect(sentReviews[0]?.durationMs).toBeGreaterThanOrEqual(8_000)
  })
})
