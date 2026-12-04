import type { Locator, Page } from "@playwright/test"
import { expect, test } from "./api"

/**
 * Listening cards for learners (#246): offered only with a voice for the course's language, timed from the word's
 * first play, and saved like any review. study-exercises.spec.ts covers the card itself (#245). Speech is faked.
 */
const preview = "/study/spanish-core-1000?mode=learn&preview=listening"
const review = "/study/spanish-core-1000?mode=review"

declare global {
  interface Window {
    spoken: string[]
  }
}

/** Swaps the browser's speech for a recorder with these voices, before the app loads. */
async function fakeSpeech(
  page: Page,
  voices: string[] = ["es-ES"]
): Promise<void> {
  await page.addInitScript((langs) => {
    window.spoken = []
    Object.defineProperty(window, "speechSynthesis", {
      value: Object.assign(new EventTarget(), {
        getVoices: () => langs.map((lang) => ({ lang })),
        speak(utterance: SpeechSynthesisUtterance) {
          window.spoken.push(utterance.text)
          utterance.dispatchEvent(new Event("start"))
        },
        cancel() {},
      }),
    })
  }, voices)
}

/**
 * Every review card comes up as listening: gato has a picture (#248), so of meaning, listening, term and
 * picture, 0.3 picks the second. Without a voice it picks the first of meaning, term and picture.
 */
async function pickListening(page: Page): Promise<void> {
  await page.addInitScript(() => {
    Math.random = () => 0.3
  })
}

const spoken = (page: Page): Promise<string[]> =>
  page.evaluate(() => window.spoken)
const playButton = (page: Page): Locator =>
  page.getByRole("button", { name: "Play the word" })
const flipButton = (page: Page): Locator =>
  page.getByRole("button", { name: "Show answer" })
const dock = (page: Page): Locator =>
  page.getByRole("group", { name: "Did you know it?" })
const defaultChoice = (page: Page): Locator =>
  dock(page).locator('[aria-keyshortcuts^="Enter"]')

test.describe("listening card", () => {
  test("The big button plays the word, and Space on it plays instead of flipping", async ({
    page,
  }) => {
    await fakeSpeech(page)
    await page.goto(preview, { waitUntil: "networkidle" })
    await playButton(page).click()
    await expect.poll(() => spoken(page)).toEqual(["casa"])
    // The button ignores presses while its spinner shows, at least a second.
    await expect(playButton(page)).toHaveAttribute("aria-busy", "false")
    await playButton(page).focus()
    await page.keyboard.press("Space")
    await expect.poll(() => spoken(page)).toEqual(["casa", "casa"])
    await expect(flipButton(page)).toBeVisible()
  })
})

test.describe("listening card in a review session", () => {
  test.skip(({ isMobile }) => isMobile, "Runs once, in the desktop project.")
  test.use({ api: { reviewsDue: true } })

  test("A slow think suggests a lower rating, any rating can be picked, and it saves like any review", async ({
    page,
    sentReviews,
  }) => {
    await page.clock.install()
    await fakeSpeech(page)
    await pickListening(page)
    await page.goto(review, { waitUntil: "networkidle" })
    await expect(page.getByRole("region", { name: "Review" })).toContainText(
      "Listen. What does it mean?"
    )
    await playButton(page).click()
    await page.clock.runFor(8_000)
    await flipButton(page).click()
    await expect(defaultChoice(page)).toContainText("I think so")
    // The learner knew it after all.
    await dock(page)
      .getByRole("button", { name: /^Yes, easily/ })
      .click()
    await expect.poll(() => sentReviews.length).toBe(1)
    expect(sentReviews[0]).toMatchObject({
      cardId: "es-gato",
      outcome: "easy",
      exercise: "listening-flip",
    })
    expect(sentReviews[0]?.durationMs).toBeGreaterThanOrEqual(8_000)
  })

  test("The think time starts at the first play, not when the card showed", async ({
    page,
  }) => {
    await page.clock.install()
    await fakeSpeech(page)
    await pickListening(page)
    // A refresh plays nothing until the learner acts (#239), so the word first plays on the button.
    await page.goto(review, { waitUntil: "networkidle" })
    await page.clock.runFor(20_000)
    await playButton(page).click()
    await page.clock.runFor(1_000)
    await flipButton(page).click()
    await expect(defaultChoice(page)).toContainText("Yes, I knew it")
  })

  test("Without a voice for the course's language, no card is a listening card", async ({
    page,
  }) => {
    await fakeSpeech(page, ["en-US", "fr-FR"])
    await pickListening(page)
    await page.goto(review, { waitUntil: "networkidle" })
    await expect(page.getByRole("textbox")).toBeVisible()
    await expect(page.getByText("Listen. What does it mean?")).toHaveCount(0)
  })
})
