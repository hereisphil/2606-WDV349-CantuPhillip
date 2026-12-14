import type { Page } from "@playwright/test"
import { expect, test } from "./api"

// Course settings (#315): what a learner changes for one course, over their Learning Settings.

/** Records what would be spoken, before the app loads. */
async function recordSpeech(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const spoken: string[] = []
    Object.assign(window, { spoken })
    Object.defineProperty(window, "speechSynthesis", {
      value: {
        speak(utterance: SpeechSynthesisUtterance) {
          spoken.push(utterance.text)
          utterance.dispatchEvent(new Event("start"))
        },
        cancel() {},
        getVoices: () => [],
      },
    })
  })
}

const spoken = (page: Page): Promise<string[]> =>
  page.evaluate(() => (window as { spoken?: string[] }).spoken ?? [])

/** From the dashboard by its button: a click, so the browser allows sound. */
async function startLearning(page: Page, link: string): Promise<void> {
  await page.goto("/dashboard", { waitUntil: "networkidle" })
  await page.getByRole("link", { name: link }).click()
  await expect(
    page.getByRole("region", { name: "New word 1 of 5" })
  ).toContainText("gato")
}

test.describe("a session follows its course's settings", () => {
  test.skip(({ isMobile }) => isMobile, "Runs once, in the desktop project.")

  test.describe("auto-play off for this course only", () => {
    test.use({
      api: { courseSettings: { "spanish-core-1000": { autoPlay: false } } },
    })

    test("nothing plays until the learner asks", async ({ page }) => {
      await recordSpeech(page)
      await startLearning(page, "Learn 10 new words in Spanish Core 1000")
      await expect(page.getByRole("button", { name: "Sound" })).toHaveAttribute(
        "aria-pressed",
        "false"
      )
      await page.getByRole("button", { name: "Play pronunciation" }).click()

      // Only the button's: auto-play would have spoken first.
      await expect.poll(() => spoken(page)).toEqual(["gato"])
    })
  })

  test.describe("auto-play on for this course, off in Learning Settings", () => {
    test.use({
      api: {
        settings: { autoPlay: false },
        courseSettings: { "spanish-core-1000": { autoPlay: true } },
      },
    })

    test("the first word plays on its own", async ({ page }) => {
      await recordSpeech(page)
      await startLearning(page, "Learn 10 new words in Spanish Core 1000")

      await expect.poll(() => spoken(page)).toEqual(["gato"])
    })
  })

  test.describe("new words a day for this course only", () => {
    test.use({
      api: {
        settings: { newWordsPerDay: 20 },
        courseSettings: { "spanish-core-1000": { newWordsPerDay: 5 } },
      },
    })

    test("the dashboard counts its own number", async ({ page }) => {
      await page.goto("/dashboard", { waitUntil: "networkidle" })

      await expect(
        page.getByRole("link", {
          name: "Learn 5 new words in Spanish Core 1000",
        })
      ).toBeVisible()
    })
  })
})
