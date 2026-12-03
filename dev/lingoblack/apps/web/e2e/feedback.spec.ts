import { expect, test } from "./api"
import { DASHBOARD, openFeedback, SESSION } from "./feedback"

/** Send feedback (#243): from the account menu and from a study session. */

test.describe("Send feedback", () => {
  test("sends a note from the dashboard with its page", async ({
    page,
    sentFeedback,
  }) => {
    await page.goto(DASHBOARD, { waitUntil: "networkidle" })
    const dialog = await openFeedback(page)
    const note = dialog.getByLabel("Your note")
    await expect(note).toBeFocused()

    await note.fill("  The dashboard is clear.  ")
    await dialog.getByText("Great", { exact: true }).click()
    await dialog.getByRole("button", { name: "Send" }).click()

    await expect(dialog.getByRole("status")).toHaveText(
      "Thank you! Your note is on its way."
    )
    await expect(dialog.getByRole("button", { name: "Done" })).toBeFocused()
    expect(sentFeedback).toEqual([
      {
        message: "The dashboard is clear.",
        mood: "happy",
        page: "/dashboard",
        courseId: null,
        cardId: null,
      },
    ])
    // It closes by itself, and opens again empty.
    await expect(dialog).toBeHidden({ timeout: 5_000 })
    await openFeedback(page)
    await expect(note).toHaveValue("")
    await expect(dialog.getByRole("status")).toHaveText("")
  })

  test("names the course and the word on screen in a session", async ({
    page,
    sentFeedback,
  }) => {
    await page.goto(SESSION, { waitUntil: "networkidle" })
    const dialog = await openFeedback(page)
    await dialog.getByLabel("Your note").fill("Why did that count as wrong?")

    // Escape closes the dialog, not the session, and the note waits.
    await page.keyboard.press("Escape")
    await expect(dialog).toBeHidden()
    await expect(page).toHaveURL(/\/study\/spanish-core-1000/)
    await openFeedback(page)
    await expect(dialog.getByLabel("Your note")).toHaveValue(
      "Why did that count as wrong?"
    )
    await expect(dialog).toContainText("We'll include the word on screen.")

    await dialog.getByRole("button", { name: "Send" }).click()
    await expect(dialog.getByRole("status")).not.toHaveText("")
    expect(sentFeedback).toEqual([
      {
        message: "Why did that count as wrong?",
        mood: null,
        page: "/study/spanish-core-1000",
        courseId: "spanish-core-1000",
        cardId: "es-gato",
      },
    ])
  })

  test("refuses a blank note and sends nothing", async ({
    page,
    sentFeedback,
  }) => {
    await page.goto(DASHBOARD, { waitUntil: "networkidle" })
    const dialog = await openFeedback(page)
    const note = dialog.getByLabel("Your note")

    await note.fill("   ")
    await dialog.getByRole("button", { name: "Send" }).click()

    expect(await note.evaluate((field) => field.matches(":invalid"))).toBe(true)
    expect(sentFeedback).toEqual([])
  })

  test.describe("when sending fails", () => {
    test.use({ api: { feedbackFail: true } })

    test("keeps the note and says so", async ({ page }) => {
      await page.goto(DASHBOARD, { waitUntil: "networkidle" })
      const dialog = await openFeedback(page)
      await dialog.getByLabel("Your note").fill("Nothing is lost.")

      await dialog.getByRole("button", { name: "Send" }).click()

      await expect(dialog.getByRole("alert")).toHaveText(
        "Couldn't send your note. It's still here, so try again."
      )
      await expect(dialog.getByLabel("Your note")).toHaveValue(
        "Nothing is lost."
      )
      await expect(dialog.getByRole("button", { name: "Send" })).toBeEnabled()
    })
  })
})
