import type { Locator, Page } from "@playwright/test"
import { expect, test } from "./api"

/**
 * A card plays its term on its own when it appears (#239), once the learner
 * has used the page. Speech is faked, so the test hears what would be spoken.
 */
const study = "/study/spanish-core-1000?mode=learn"

type Spoken = { text: string; lang: string }

declare global {
  interface Window {
    spoken: Spoken[]
    cancels: number
  }
}

/** Swaps the browser's speech for a recorder before the app loads. */
async function recordSpeech(page: Page): Promise<void> {
  await page.addInitScript(() => {
    window.spoken = []
    window.cancels = 0
    Object.defineProperty(window, "speechSynthesis", {
      value: {
        speak(utterance: SpeechSynthesisUtterance) {
          window.spoken.push({ text: utterance.text, lang: utterance.lang })
          utterance.dispatchEvent(new Event("start"))
        },
        cancel() {
          window.cancels += 1
        },
      },
    })
  })
}

function spoken(page: Page): Promise<Spoken[]> {
  return page.evaluate(() => window.spoken)
}

test.describe("study session pronunciation", () => {
  test.skip(({ isMobile }) => isMobile, "Runs once, in the desktop project.")

  test("A refresh on a study page plays nothing until the learner acts", async ({
    page,
  }) => {
    await recordSpeech(page)
    await page.goto(study, { waitUntil: "networkidle" })
    await expect(
      page.getByRole("region", { name: "New word 1 of 5" })
    ).toContainText("gato")
    expect(await spoken(page)).toEqual([])
    // The speaker button still works.
    await page.getByRole("button", { name: "Play pronunciation" }).click()
    await expect
      .poll(() => spoken(page))
      .toEqual([{ text: "gato", lang: "es" }])
  })

  test("Each card plays its term once as it appears, and the summary stops it", async ({
    page,
  }) => {
    await recordSpeech(page)
    await page.goto(`${study}&preview=complete`, { waitUntil: "networkidle" })
    // The learner has used the page: a click starts the words again.
    await page.getByRole("button", { name: "Study these words again" }).click()
    await expect
      .poll(() => spoken(page))
      .toEqual([{ text: "gato", lang: "es" }])

    // Revealing keeps the card, so nothing plays again.
    await page.getByRole("button", { name: "Reveal answer" }).click()
    await expect(page.getByRole("region", { name: "Answer" })).toBeVisible()
    expect(await spoken(page)).toHaveLength(1)

    // The next word plays its own term.
    await page.keyboard.press("3")
    await expect.poll(async () => (await spoken(page)).length).toBe(2)
    const [, next] = await spoken(page)
    expect(next?.text).not.toBe("gato")
    expect(next?.lang).toBe("es")

    // Ending the session stops anything still playing.
    for (let word = 1; word < 5; word += 1) {
      await page.getByRole("button", { name: "Reveal answer" }).click()
      await page.keyboard.press("3")
    }
    await expect(page.getByRole("region", { name: "All done!" })).toBeVisible()
    const cancelsAtEnd = await page.evaluate(() => window.cancels)
    expect(cancelsAtEnd).toBeGreaterThan(0)
    expect(await spoken(page)).toHaveLength(5)
  })

  test("A missed word plays again when it comes back", async ({ page }) => {
    await recordSpeech(page)
    await page.goto(`${study}&preview=complete`, { waitUntil: "networkidle" })
    await page.getByRole("button", { name: "Study these words again" }).click()
    // Miss every word, so the first one comes back after the other four.
    for (let word = 0; word < 5; word += 1) {
      await page.getByRole("button", { name: "Reveal answer" }).click()
      await page.keyboard.press("1")
    }
    await expect
      .poll(async () => (await spoken(page)).map(({ text }) => text))
      .toEqual(["gato", "casa", "comer", "rápido", "¿Qué tal?", "gato"])
  })
})

test.describe("with auto-play off (#249)", () => {
  test.skip(({ isMobile }) => isMobile, "Runs once, in the desktop project.")
  test.use({ api: { settings: { autoPlay: false } } })

  test("No word plays on its own, and the speaker button still works", async ({
    page,
  }) => {
    await recordSpeech(page)
    await page.goto(`${study}&preview=complete`, { waitUntil: "networkidle" })
    // A click counts as using the page, so only the setting keeps it quiet.
    await page.getByRole("button", { name: "Study these words again" }).click()
    await expect(
      page.getByRole("button", { name: "Reveal answer" })
    ).toBeVisible()
    await page.getByRole("button", { name: "Reveal answer" }).click()
    await page.keyboard.press("3")
    await expect(
      page.getByRole("button", { name: "Reveal answer" })
    ).toBeVisible()
    expect(await spoken(page)).toEqual([])

    await page.getByRole("button", { name: "Play pronunciation" }).click()
    await expect.poll(() => spoken(page)).toHaveLength(1)
  })
})

/** The header's toggle for this session's auto-play (#269). */
const autoPlayToggle = (page: Page): Locator =>
  page.getByRole("button", { name: "Sound" })

test.describe("muting auto-play for one session (#269)", () => {
  test.skip(({ isMobile }) => isMobile, "Runs once, in the desktop project.")

  test("Muting stops words playing on their own, and the speaker still works", async ({
    page,
    sentSettings,
  }) => {
    await recordSpeech(page)
    await page.goto(`${study}&preview=complete`, { waitUntil: "networkidle" })
    await page.getByRole("button", { name: "Study these words again" }).click()
    await expect
      .poll(() => spoken(page))
      .toEqual([{ text: "gato", lang: "es" }])

    // Muting cuts off the word that is playing.
    const cancelsBefore = await page.evaluate(() => window.cancels)
    await expect(autoPlayToggle(page)).toHaveAttribute("aria-pressed", "true")
    await autoPlayToggle(page).click()
    await expect(autoPlayToggle(page)).toHaveAttribute("aria-pressed", "false")
    expect(await page.evaluate(() => window.cancels)).toBeGreaterThan(
      cancelsBefore
    )

    // The next words stay quiet, until the speaker is pressed.
    for (let word = 0; word < 2; word += 1) {
      await page.getByRole("button", { name: "Reveal answer" }).click()
      await page.keyboard.press("3")
    }
    await expect(
      page.getByRole("button", { name: "Reveal answer" })
    ).toBeVisible()
    expect(await spoken(page)).toHaveLength(1)
    await page.getByRole("button", { name: "Play pronunciation" }).click()
    await expect.poll(() => spoken(page)).toHaveLength(2)

    // Turning it back on plays the word on screen, and the words after it.
    await autoPlayToggle(page).click()
    await expect.poll(() => spoken(page)).toHaveLength(3)
    await page.getByRole("button", { name: "Reveal answer" }).click()
    await page.keyboard.press("3")
    await expect.poll(() => spoken(page)).toHaveLength(4)

    // The saved setting never changes.
    expect(sentSettings).toEqual([])
  })
})

test.describe("muting with auto-play off in Learning Settings (#269)", () => {
  test.skip(({ isMobile }) => isMobile, "Runs once, in the desktop project.")
  test.use({ api: { settings: { autoPlay: false } } })

  test("The toggle starts off, and turning it on plays the word", async ({
    page,
    sentSettings,
  }) => {
    await recordSpeech(page)
    await page.goto(`${study}&preview=complete`, { waitUntil: "networkidle" })
    await page.getByRole("button", { name: "Study these words again" }).click()
    await expect(autoPlayToggle(page)).toHaveAttribute("aria-pressed", "false")
    expect(await spoken(page)).toEqual([])

    await autoPlayToggle(page).click()
    await expect
      .poll(() => spoken(page))
      .toEqual([{ text: "gato", lang: "es" }])
    expect(sentSettings).toEqual([])
  })
})
