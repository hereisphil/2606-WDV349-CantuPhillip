import type { Locator, Page } from "@playwright/test"
import { DEFAULT_LEARNER_SETTINGS as defaults } from "@workspace/schemas/api/settings"
import { expect, test } from "./api"

// Learning Settings (#249, #134, #133): every setting saves on change.
// Runs at desktop width and 375 px.

async function openSettings(page: Page): Promise<void> {
  await page.goto("/settings", { waitUntil: "networkidle" })
  await expect(
    page.getByRole("heading", { level: 1, name: "Learning Settings" })
  ).toBeVisible()
}

/** A choice, clicked where a learner would: its label. */
function choose(page: Page, newWords: string): Promise<void> {
  return page
    .getByRole("group", { name: "New words a day" })
    .getByText(newWords, { exact: true })
    .click()
}

const autoPlay = (page: Page): Locator =>
  page.getByRole("switch", { name: "Play words automatically" })

const classroomMode = (page: Page): Locator =>
  page.getByRole("switch", { name: "Classroom mode" })

/** One card's quiet "Saved", or why it failed. */
const status = (
  page: Page,
  card:
    | "New words a day"
    | "Play words automatically"
    | "Classroom mode"
    | "How you grade words"
    | "Review goal"
    | "Strict spelling"
): Locator => page.getByRole("region", { name: card }).getByRole("status")

test.describe("Learning Settings", () => {
  test("opens from the account menu", async ({ page }) => {
    await page.goto("/dashboard", { waitUntil: "networkidle" })
    await page
      .getByRole("button", { name: /^Account menu, Ana/ })
      .filter({ visible: true })
      .click()
    await page.getByRole("menuitem", { name: "Learning Settings" }).click()

    await expect(page).toHaveURL(/\/settings$/)
    await expect(page.getByRole("radio", { name: "10" })).toBeChecked()
    await expect(autoPlay(page)).toBeChecked()
    await expect(classroomMode(page)).not.toBeChecked()
  })

  test("saves new words a day on change, with a quiet Saved", async ({
    page,
    sentSettings,
  }) => {
    await openSettings(page)
    await choose(page, "15")

    await expect(page.getByRole("radio", { name: "15" })).toBeChecked()
    await expect(status(page, "New words a day")).toHaveText("Saved")
    expect(sentSettings).toEqual([
      { ...defaults, newWordsPerDay: 15, autoPlay: true },
    ])
  })

  test("saves auto-play on change, keeping new words a day", async ({
    page,
    sentSettings,
  }) => {
    await openSettings(page)
    await choose(page, "5")
    await expect(status(page, "New words a day")).toHaveText("Saved")
    await autoPlay(page).focus()
    await page.keyboard.press("Space")

    await expect(autoPlay(page)).not.toBeChecked()
    await expect(status(page, "Play words automatically")).toHaveText("Saved")
    expect(sentSettings).toEqual([
      { ...defaults, newWordsPerDay: 5, autoPlay: true },
      { ...defaults, newWordsPerDay: 5, autoPlay: false },
    ])
  })

  test("saves Classroom mode on change, with what it does (#134)", async ({
    page,
    sentSettings,
  }) => {
    await openSettings(page)
    const card = page.getByRole("region", { name: "Classroom mode" })
    await expect(card).toContainText("You can always pause a session yourself")

    await classroomMode(page).focus()
    await page.keyboard.press("Space")

    await expect(classroomMode(page)).toBeChecked()
    await expect(status(page, "Classroom mode")).toHaveText("Saved")
    await expect(card).toContainText(
      "Your session pauses and hides the card whenever you leave this window."
    )
    await expect(card).not.toContainText("You can always pause")
    expect(sentSettings).toEqual([{ ...defaults, classroomMode: true }])
  })

  test("Saved never moves the next card from under the pointer", async ({
    page,
  }) => {
    await openSettings(page)
    const card = page.getByRole("region", { name: "Play words automatically" })
    const before = await card.boundingBox()
    await choose(page, "15")
    await expect(status(page, "New words a day")).toHaveText("Saved")

    expect((await card.boundingBox())?.y).toBe(before?.y)
  })

  test("the arrow keys move between the choices", async ({
    page,
    sentSettings,
  }) => {
    await openSettings(page)
    await page.getByRole("radio", { name: "10" }).focus()
    await page.keyboard.press("ArrowRight")

    await expect(page.getByRole("radio", { name: "15" })).toBeChecked()
    await expect.poll(() => sentSettings.length).toBe(1)
  })

  test("saves the grading mode, the review goal and FSRS names (#133)", async ({
    page,
    sentSettings,
  }) => {
    await openSettings(page)
    const grading = page.getByRole("group", { name: "How you grade words" })
    const goal = page.getByRole("group", { name: "Review goal" })
    await expect(
      grading.getByRole("radio", { name: "Guided (Default)" })
    ).toBeChecked()
    await expect(
      goal.getByRole("radio", { name: "Balanced (Default)" })
    ).toBeChecked()

    await grading.getByText("Detailed", { exact: true }).click()
    await expect(status(page, "How you grade words")).toHaveText("Saved")
    await goal.getByText("Exam prep", { exact: true }).click()
    await expect(status(page, "Review goal")).toHaveText("Saved")
    await page
      .getByRole("switch", { name: "Use classic flashcard button names" })
      .focus()
    await page.keyboard.press("Space")

    await expect(grading.getByRole("radio", { name: "Detailed" })).toBeChecked()
    await expect(goal.getByRole("radio", { name: "Exam prep" })).toBeChecked()
    await expect.poll(() => sentSettings.length).toBe(3)
    expect(sentSettings).toEqual([
      { ...defaults, gradingMode: "full" },
      { ...defaults, gradingMode: "full", desiredRetention: 0.95 },
      {
        ...defaults,
        gradingMode: "full",
        desiredRetention: 0.95,
        showFsrsNames: true,
      },
    ])
  })

  test("quick changes on three cards keep each other, saved in order", async ({
    page,
    sentSettings,
  }) => {
    await openSettings(page)
    // The first save is slow: sent alongside, the later ones would land first and be undone by it.
    let held = false
    await page.route("**/api/settings", async (route) => {
      if (route.request().method() === "PUT" && !held) {
        held = true
        await new Promise((resolve) => setTimeout(resolve, 800))
      }
      await route.fallback()
    })
    // No waiting between them: each change starts from the one before.
    await choose(page, "20")
    await autoPlay(page).click()
    await page
      .getByRole("group", { name: "Review goal" })
      .getByText("Exam prep", { exact: true })
      .click()

    await expect(status(page, "New words a day")).toHaveText("Saved")
    await expect(status(page, "Play words automatically")).toHaveText("Saved")
    await expect(status(page, "Review goal")).toHaveText("Saved")
    await expect(page.getByRole("radio", { name: "20" })).toBeChecked()
    await expect(autoPlay(page)).not.toBeChecked()
    await expect(page.getByRole("radio", { name: "Exam prep" })).toBeChecked()
    expect(sentSettings).toEqual([
      { ...defaults, newWordsPerDay: 20 },
      { ...defaults, newWordsPerDay: 20, autoPlay: false },
      {
        ...defaults,
        newWordsPerDay: 20,
        autoPlay: false,
        desiredRetention: 0.95,
      },
    ])
  })

  test("each choice is described in plain words, never FSRS's grade names", async ({
    page,
  }) => {
    await openSettings(page)

    await expect(
      page.getByRole("radio", { name: "Simple" })
    ).toHaveAccessibleDescription(
      "Two choices every time: Missed it or Got it."
    )
    await expect(
      page.getByRole("radio", { name: "Casual" })
    ).toHaveAccessibleDescription(
      "Remember about 85% Far fewer reviews. More words slip away between them."
    )
  })

  test("strict spelling is off, and chosen for each language studied (#147)", async ({
    page,
    sentSettings,
  }) => {
    await openSettings(page)
    const strict = page.getByRole("region", { name: "Strict spelling" })
    // One switch per learning language of the learner's courses, all off.
    const switches = strict.getByRole("switch")
    await expect(switches).toHaveCount(4)
    for (const name of ["Spanish", "Japanese", "French", "Portuguese"]) {
      await expect(strict.getByRole("switch", { name })).not.toBeChecked()
    }
    await expect(
      strict.getByRole("switch", { name: "Spanish" })
    ).toHaveAccessibleDescription(
      /^Words you type must be written exactly\. Accents, capitals and punctuation all count\./
    )

    await strict.getByRole("switch", { name: "French" }).click()
    await expect(strict.getByRole("switch", { name: "French" })).toBeChecked()
    await expect(status(page, "Strict spelling")).toHaveText("Saved")
    await strict.getByRole("switch", { name: "Spanish" }).click()
    await expect(status(page, "Strict spelling")).toHaveText("Saved")
    await strict.getByRole("switch", { name: "French" }).click()
    await expect(status(page, "Strict spelling")).toHaveText("Saved")

    expect(sentSettings.map((sent) => sent.strictSpelling)).toEqual([
      ["fr"],
      ["fr", "es"],
      ["es"],
    ])
  })

  test("the dashboard follows a new number at once", async ({ page }) => {
    await page.goto("/dashboard", { waitUntil: "networkidle" })
    await expect(
      page.getByRole("link", {
        name: "Learn 10 new words in Spanish Core 1000",
      })
    ).toBeVisible()

    await openSettings(page)
    await choose(page, "5")
    await expect(status(page, "New words a day")).toHaveText("Saved")
    await page.goBack({ waitUntil: "networkidle" })

    await expect(
      page.getByRole("link", { name: "Learn 5 new words in Spanish Core 1000" })
    ).toBeVisible()
  })
})

test.describe("with settings saved before", () => {
  test.use({ api: { settings: { newWordsPerDay: 20, autoPlay: false } } })

  test("shows them", async ({ page }) => {
    await openSettings(page)

    await expect(page.getByRole("radio", { name: "20" })).toBeChecked()
    await expect(autoPlay(page)).not.toBeChecked()
    await expect(
      page.getByText("You can always press the speaker to hear a word.")
    ).toBeVisible()
  })
})

test.describe("auto-play in the next session", () => {
  test.skip(({ isMobile }) => isMobile, "Runs once, in the desktop project.")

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
  async function startLearning(page: Page): Promise<void> {
    await page.goto("/dashboard", { waitUntil: "networkidle" })
    await page
      .getByRole("link", { name: "Learn 10 new words in Spanish Core 1000" })
      .click()
    await expect(
      page.getByRole("region", { name: "New word 1 of 5" })
    ).toContainText("gato")
  }

  test("on, the first word plays on its own", async ({ page }) => {
    await recordSpeech(page)
    await startLearning(page)

    await expect.poll(() => spoken(page)).toEqual(["gato"])
  })

  test("turned off, nothing plays until the learner asks", async ({ page }) => {
    await recordSpeech(page)
    await openSettings(page)
    await autoPlay(page).focus()
    await page.keyboard.press("Space")
    await expect(status(page, "Play words automatically")).toHaveText("Saved")

    await startLearning(page)
    await page.getByRole("button", { name: "Play pronunciation" }).click()

    // Only the button's: auto-play would have spoken first.
    await expect.poll(() => spoken(page)).toEqual(["gato"])
  })
})

test.describe("when a save fails", () => {
  test.use({ api: { settingsFail: true } })

  test("says so and shows what is still saved", async ({ page }) => {
    await openSettings(page)
    await choose(page, "20")

    await expect(page.getByRole("alert")).toHaveText(
      "That didn't save. Check your connection, then try again."
    )
    await expect(page.getByRole("radio", { name: "10" })).toBeChecked()
  })
})
