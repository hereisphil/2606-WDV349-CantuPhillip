import type { Locator, Page } from "@playwright/test"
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

const spanishSettings = "/settings/spanish-core-1000"

async function openCourseSettings(page: Page): Promise<void> {
  await page.goto(spanishSettings, { waitUntil: "networkidle" })
  await expect(
    page.getByRole("heading", { level: 1, name: "Course settings" })
  ).toBeVisible()
}

/** A card, by its heading. */
const card = (
  page: Page,
  name: "New words a day" | "Play words automatically" | "Review goal"
): Locator => page.getByRole("region", { name })

const autoPlay = (page: Page): Locator =>
  page.getByRole("switch", { name: "Play words automatically" })

const follows = "Same as your Learning Settings."

test.describe("the course settings page", () => {
  test("opens from Learning Settings, one link per course", async ({
    page,
  }) => {
    await page.goto("/settings", { waitUntil: "networkidle" })
    const courses = page.getByRole("region", {
      name: "Settings for one course",
    })
    await expect(courses.getByRole("link")).toHaveCount(4)
    await courses.getByRole("link", { name: /Spanish Core 1000/ }).click()

    await expect(page).toHaveURL(/\/settings\/spanish-core-1000$/)
    await expect(page.locator("main")).toContainText("Spanish Core 1000")
    await expect(page).toHaveTitle(
      "Course settings: Spanish Core 1000 · LingoBlack"
    )
  })

  test("opens from the end of a session", async ({ page }) => {
    await page.goto("/study/spanish-core-1000?mode=learn&preview=complete", {
      waitUntil: "networkidle",
    })
    await page.getByRole("link", { name: "Settings for this course" }).click()

    await expect(page).toHaveURL(/\/settings\/spanish-core-1000$/)
  })

  test("opens from the course's overview", async ({ page }) => {
    await page.goto("/courses/spanish-core-1000", { waitUntil: "networkidle" })
    await page
      .locator("main")
      .getByRole("link", { name: "Settings for this course" })
      .click()

    await expect(page).toHaveURL(/\/settings\/spanish-core-1000$/)
  })

  test("starts with every setting following Learning Settings", async ({
    page,
  }) => {
    await openCourseSettings(page)

    await expect(page.getByRole("radio", { name: "10" })).toBeChecked()
    await expect(autoPlay(page)).toBeChecked()
    await expect(page.getByRole("radio", { name: "Balanced" })).toBeChecked()
    for (const name of [
      "New words a day",
      "Play words automatically",
      "Review goal",
    ] as const) {
      await expect(card(page, name)).toContainText(follows)
      await expect(card(page, name).getByRole("button")).toHaveCount(0)
    }
  })

  test("saves a change for this course only, and says what Learning Settings have", async ({
    page,
    sentCourseSettings,
    sentSettings,
  }) => {
    await openCourseSettings(page)
    await card(page, "New words a day").getByText("20", { exact: true }).click()

    await expect(card(page, "New words a day").getByRole("status")).toHaveText(
      "Saved"
    )
    await expect(card(page, "New words a day")).toContainText(
      "Only for this course. Your Learning Settings: 10."
    )
    await expect(card(page, "Review goal")).toContainText(follows)
    expect(sentCourseSettings).toEqual([
      {
        courseId: "spanish-core-1000",
        settings: {
          newWordsPerDay: 20,
          autoPlay: null,
          desiredRetention: null,
        },
      },
    ])
    expect(sentSettings).toEqual([])
  })

  test("each change keeps the others", async ({ page, sentCourseSettings }) => {
    await openCourseSettings(page)
    await autoPlay(page).focus()
    await page.keyboard.press("Space")
    await expect(
      card(page, "Play words automatically").getByRole("status")
    ).toHaveText("Saved")
    await card(page, "Review goal").getByText("Exam prep").click()
    await expect(card(page, "Review goal").getByRole("status")).toHaveText(
      "Saved"
    )

    await expect(card(page, "Play words automatically")).toContainText(
      "Only for this course. Your Learning Settings: On."
    )
    await expect(card(page, "Review goal")).toContainText(
      "Only for this course. Your Learning Settings: Balanced."
    )
    expect(sentCourseSettings.map(({ settings }) => settings)).toEqual([
      { newWordsPerDay: null, autoPlay: false, desiredRetention: null },
      { newWordsPerDay: null, autoPlay: false, desiredRetention: 0.95 },
    ])
  })

  test("quick changes on three cards keep each other, saved in order", async ({
    page,
    sentCourseSettings,
  }) => {
    await openCourseSettings(page)
    // The first save is slow: sent alongside, the later ones would land first and be undone by it.
    let held = false
    await page.route("**/api/courses/*/settings", async (route) => {
      if (route.request().method() === "PUT" && !held) {
        held = true
        await new Promise((resolve) => setTimeout(resolve, 800))
      }
      await route.fallback()
    })
    // No waiting between them: each change starts from the one before.
    await card(page, "New words a day").getByText("20", { exact: true }).click()
    await autoPlay(page).click()
    await card(page, "Review goal").getByText("Exam prep").click()

    await expect(page.getByRole("status")).toHaveText(Array(3).fill("Saved"))
    await expect(
      page.getByRole("button", { name: /^Use Learning Settings/ })
    ).toHaveCount(3)
    expect(sentCourseSettings.map(({ settings }) => settings)).toEqual([
      { newWordsPerDay: 20, autoPlay: null, desiredRetention: null },
      { newWordsPerDay: 20, autoPlay: false, desiredRetention: null },
      { newWordsPerDay: 20, autoPlay: false, desiredRetention: 0.95 },
    ])
  })

  test("the dashboard follows the course's new number at once", async ({
    page,
  }) => {
    await openCourseSettings(page)
    await card(page, "New words a day").getByText("5", { exact: true }).click()
    await expect(card(page, "New words a day").getByRole("status")).toHaveText(
      "Saved"
    )
    await page.goto("/dashboard", { waitUntil: "networkidle" })

    await expect(
      page.getByRole("link", { name: "Learn 5 new words in Spanish Core 1000" })
    ).toBeVisible()
  })
})

test.describe("a course with its own settings", () => {
  test.use({
    api: {
      settings: { newWordsPerDay: 15, autoPlay: false, desiredRetention: 0.85 },
      courseSettings: {
        "spanish-core-1000": { newWordsPerDay: 5, autoPlay: true },
      },
    },
  })

  test("shows its own values, and the learner's beside them", async ({
    page,
  }) => {
    await openCourseSettings(page)

    await expect(
      page.getByRole("radio", { name: "5", exact: true })
    ).toBeChecked()
    await expect(autoPlay(page)).toBeChecked()
    await expect(card(page, "New words a day")).toContainText(
      "Only for this course. Your Learning Settings: 15."
    )
    await expect(card(page, "Play words automatically")).toContainText(
      "Only for this course. Your Learning Settings: Off."
    )
    // Not changed here: the learner's own, Casual.
    await expect(page.getByRole("radio", { name: "Casual" })).toBeChecked()
    await expect(card(page, "Review goal")).toContainText(follows)
  })

  test("a reset follows Learning Settings again, and keeps focus on the card", async ({
    page,
    sentCourseSettings,
  }) => {
    await openCourseSettings(page)
    await page
      .getByRole("button", {
        name: "Use Learning Settings for New words a day",
      })
      .click()

    await expect(page.getByRole("radio", { name: "15" })).toBeChecked()
    await expect(card(page, "New words a day")).toContainText(follows)
    await expect(page.locator("#new-words-source")).toBeFocused()
    // The other change stays.
    await expect(card(page, "Play words automatically")).toContainText(
      "Only for this course."
    )
    expect(sentCourseSettings.map(({ settings }) => settings)).toEqual([
      { newWordsPerDay: null, autoPlay: true, desiredRetention: null },
    ])
  })
})

test.describe("when a course's save fails", () => {
  test.use({ api: { courseSettingsFail: true } })

  test("says so and shows what is still saved", async ({ page }) => {
    await openCourseSettings(page)
    await card(page, "New words a day").getByText("20", { exact: true }).click()

    await expect(page.getByRole("alert")).toHaveText(
      "That didn't save. Check your connection, then try again."
    )
    await expect(page.getByRole("radio", { name: "10" })).toBeChecked()
    await expect(card(page, "New words a day")).toContainText(follows)
  })
})

test("a course that does not exist says so", async ({ page }) => {
  await page.goto("/settings/no-such-course", { waitUntil: "networkidle" })

  await expect(
    page.getByRole("heading", { name: "We couldn't find that course" })
  ).toBeVisible()
})
