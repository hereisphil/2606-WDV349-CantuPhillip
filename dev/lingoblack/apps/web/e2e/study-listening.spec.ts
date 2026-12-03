import type { Locator, Page } from "@playwright/test"
import { expect, test } from "./api"

/**
 * A listening card (#246): hear a word, think of its meaning, flip, and rate it. Speech is faked, with a Spanish
 * voice unless a test says otherwise, so the test hears what would be spoken.
 */
const preview = "/study/spanish-core-1000?preview="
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

/** Every review card comes up as listening: of meaning, listening and term, 0.4 picks the second. */
async function pickListening(page: Page): Promise<void> {
  await page.addInitScript(() => {
    Math.random = () => 0.4
  })
}

const flip = (page: Page): Locator =>
  page.getByRole("button", { name: "Show answer" })
const dock = (page: Page): Locator =>
  page.getByRole("group", { name: "Did you know it?" })

test.describe("listening card", () => {
  test("The front gives no text from the word, and plays it on the button", async ({
    page,
  }) => {
    await fakeSpeech(page)
    await page.goto(`${preview}listening`, { waitUntil: "networkidle" })
    const card = page.getByRole("region", { name: "Review" })
    await expect(card).toContainText("Listen. What does it mean?")
    await expect(card).not.toContainText("gato")
    await expect(page.getByText("Noun")).toHaveCount(0)
    await page.getByRole("button", { name: "Play the word" }).click()
    await expect
      .poll(() => page.evaluate(() => window.spoken))
      .toContain("gato")
    await expect(flip(page)).toBeVisible()
  })

  for (const key of ["Enter", "Space"]) {
    test(`${key} flips to the word, its meaning and the dock`, async ({
      page,
    }) => {
      await page.goto(`${preview}listening`, { waitUntil: "networkidle" })
      await expect(flip(page)).toBeVisible()
      await page.keyboard.press(key)
      await expect(page.locator("main p", { hasText: /^gato$/ })).toBeVisible()
      const answer = page.getByRole("region", { name: "Answer" })
      await expect(answer).toBeFocused()
      await expect(answer.locator("p", { hasText: /^cat$/ })).toBeVisible()
      await expect(dock(page).getByRole("button")).toHaveCount(4)
    })
  }

  test("Space on the focused play button plays the word, and doesn't flip", async ({
    page,
  }) => {
    await fakeSpeech(page)
    await page.goto(`${preview}listening`, { waitUntil: "networkidle" })
    await page.getByRole("button", { name: "Play the word" }).focus()
    await page.keyboard.press("Space")
    await expect
      .poll(() => page.evaluate(() => window.spoken))
      .toContain("gato")
    await expect(flip(page)).toBeVisible()
  })

  for (const [name, label] of [
    ["listening-flipped", "Yes, I knew it"],
    ["listening-slow", "I think so"],
    ["listening-very-slow", "No, I didn't"],
  ] as const) {
    test(`${name}: Enter's choice is ${label}`, async ({ page }) => {
      await page.goto(`${preview}${name}`, { waitUntil: "networkidle" })
      await expect(
        dock(page).locator('[aria-keyshortcuts^="Enter"]')
      ).toContainText(label)
    })
  }
})

test.describe("listening card in a review session", () => {
  test.skip(({ isMobile }) => isMobile, "Runs once, in the desktop project.")
  test.use({ api: { reviewsDue: true } })

  test("A slow flip suggests a lower rating, any rating can be picked, and it saves like any review", async ({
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
    await page.getByRole("button", { name: "Play the word" }).click()
    await page.clock.runFor(8_000)
    await flip(page).click()
    await expect(
      dock(page).locator('[aria-keyshortcuts^="Enter"]')
    ).toContainText("I think so")
    // The learner knew it after all.
    await dock(page)
      .getByRole("button", { name: /^Yes, easily/ })
      .click()
    await expect.poll(() => sentReviews.length).toBe(1)
    expect(sentReviews[0]).toMatchObject({ cardId: "es-gato", outcome: "easy" })
    expect(sentReviews[0]?.durationMs).toBeGreaterThanOrEqual(8_000)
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
