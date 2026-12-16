import type { Locator, Page } from "@playwright/test"
import { expect, test } from "./api"
import { openPractice } from "./study"

/** Focus mode (#290): one click puts the session in full screen, and every way out returns to the same session. */
const study = "/study/spanish-core-1000?mode=learn"
const WORDS = 5

function isFullScreen(page: Page): Promise<boolean> {
  return page.evaluate(() => document.fullscreenElement !== null)
}

function focusButton(page: Page): Locator {
  return page.getByRole("button", { name: "Focus", exact: true })
}

function leaveFocusButton(page: Page): Locator {
  return page.getByRole("button", { name: "Leave focus" })
}

async function expectNormalHeader(page: Page): Promise<void> {
  await expect(focusButton(page)).toBeVisible()
  await expect(page.getByRole("button", { name: "Feedback" })).toBeVisible()
  await expect(page.getByRole("button", { name: /Theme/ })).toBeVisible()
}

test.describe("focus mode", () => {
  test.skip(({ isMobile }) => isMobile, "Runs once, in the desktop project.")

  test("the button enters full screen and leaves it, with Feedback and Theme out of the way", async ({
    page,
  }) => {
    await page.goto(study, { waitUntil: "networkidle" })
    await expectNormalHeader(page)

    await focusButton(page).click()
    await expect.poll(() => isFullScreen(page)).toBe(true)
    await expect(leaveFocusButton(page)).toBeVisible()
    await expect(page.getByRole("button", { name: "Sound" })).toBeVisible()
    await expect(page.getByRole("button", { name: "Feedback" })).toHaveCount(0)
    await expect(page.getByRole("button", { name: /Theme/ })).toHaveCount(0)

    await leaveFocusButton(page).click()
    await expect.poll(() => isFullScreen(page)).toBe(false)
    await expectNormalHeader(page)
  })

  test("F enters, the first Esc leaves focus mode and a second exits the session", async ({
    page,
  }) => {
    await page.goto(study, { waitUntil: "networkidle" })
    const card = page.getByRole("region", { name: "New word 1 of 5" })
    await page.getByRole("button", { name: "Next", exact: true }).click()
    const second = page.getByRole("region", { name: "New word 2 of 5" })
    await expect(second).toBeVisible()

    await page.keyboard.press("f")
    await expect.poll(() => isFullScreen(page)).toBe(true)

    await page.keyboard.press("Escape")
    await expect.poll(() => isFullScreen(page)).toBe(false)
    // Still in the session, on the same word.
    await expect(page).toHaveURL(/\/study\//)
    await expect(second).toBeVisible()
    await expect(card).toHaveCount(0)
    await expectNormalHeader(page)

    await page.keyboard.press("Escape")
    await expect(page).toHaveURL(/\/dashboard/)
  })

  test("leaving full screen with the browser's own controls updates the header", async ({
    page,
  }) => {
    await page.goto(study, { waitUntil: "networkidle" })
    await focusButton(page).click()
    await expect(leaveFocusButton(page)).toBeVisible()

    // Some browsers end full screen on Esc themselves, then still send the key: it must not exit the session too.
    await page.evaluate(async () => {
      await document.exitFullscreen()
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }))
    })
    await expectNormalHeader(page)
    await expect(page).toHaveURL(/\/study\//)
  })

  test("the summary stays in focus mode, and Back to dashboard leaves it", async ({
    page,
  }) => {
    await openPractice(page, study)
    await focusButton(page).click()
    await expect.poll(() => isFullScreen(page)).toBe(true)

    // F types into the answer field, as any letter does.
    const field = page.getByRole("textbox", { name: "Your answer" })
    await field.press("f")
    await expect(field).toHaveValue("f")
    await expect.poll(() => isFullScreen(page)).toBe(true)
    await field.fill("")

    for (let word = 0; word < WORDS; word += 1) {
      await page.getByRole("button", { name: "Reveal answer" }).click()
      await expect(
        page.getByRole("group", { name: "Did you know it?" })
      ).toBeVisible()
      await page.keyboard.press("3")
    }
    await expect(page.getByRole("region", { name: "All done!" })).toBeVisible()
    expect(await isFullScreen(page)).toBe(true)

    await page.getByRole("link", { name: "Back to dashboard" }).click()
    await expect(page).toHaveURL(/\/dashboard/)
    await expect.poll(() => isFullScreen(page)).toBe(false)
  })

  test("no Focus button where the browser can't go full screen", async ({
    page,
  }) => {
    // As on iPhone Safari.
    await page.addInitScript(() => {
      Object.defineProperty(Document.prototype, "fullscreenEnabled", {
        get: () => false,
      })
    })
    await page.goto(study, { waitUntil: "networkidle" })
    await expect(page.getByRole("button", { name: "Feedback" })).toBeVisible()
    await expect(focusButton(page)).toHaveCount(0)
    await page.keyboard.press("f")
    expect(await isFullScreen(page)).toBe(false)
  })
})
