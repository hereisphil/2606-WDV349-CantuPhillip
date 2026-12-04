import type { Locator, Page } from "@playwright/test"
import { expect, test } from "./api"

/**
 * One word tested more than one way (#245). The previews force an exercise on
 * the casa card. A "house" flip is slow from 7 s, very slow from 14 s.
 */
const study = "/study/spanish-core-1000?mode=learn"

const card = (page: Page): Locator =>
  page.getByRole("region", { name: "Practice" })

const dock = (page: Page): Locator =>
  page.getByRole("group", { name: "Did you know it?" })

/** The dock's default is the one Enter picks. Choices run worst to best, keys 1 to 4. */
async function expectDefault(page: Page, name: string): Promise<void> {
  const button = dock(page).getByRole("button", { name })
  await expect(button).toHaveAttribute("aria-keyshortcuts", /^Enter \d$/)
}

test.describe("study session exercises", () => {
  test.skip(({ isMobile }) => isMobile, "Runs once, in the desktop project.")

  test("A listening card hides the word until it flips", async ({ page }) => {
    await page.goto(`${study}&preview=listening`, { waitUntil: "networkidle" })

    await expect(card(page)).toContainText("Listen. What does it mean?")
    await expect(card(page)).not.toContainText("casa")
    await expect(
      card(page).getByRole("button", { name: "Play the word" })
    ).toBeVisible()
    await expect(page.getByRole("textbox")).toHaveCount(0)

    await page.keyboard.press("Space")

    await expect(card(page)).toContainText("casa")
    await expect(page.getByRole("region", { name: "Answer" })).toContainText(
      "house"
    )
    await expectDefault(page, "Yes, I knew it")
  })

  test("A slow flip moves the default down, and any choice still counts", async ({
    page,
  }) => {
    await page.clock.install()
    await page.goto(`${study}&preview=listening`, { waitUntil: "networkidle" })
    await page.clock.runFor(9_000)
    await page.getByRole("button", { name: "Show answer" }).click()

    await expectDefault(page, "I think so")
    await expect(dock(page).getByRole("button")).toHaveCount(4)
  })

  test("A very slow flip suggests the word was missed", async ({ page }) => {
    await page.clock.install()
    await page.goto(`${study}&preview=listening`, { waitUntil: "networkidle" })
    await page.clock.runFor(15_000)
    await page.keyboard.press("Enter")

    await expectDefault(page, "No, I didn't")
  })

  test("A production card asks for the word, typed in Spanish", async ({
    page,
  }) => {
    await page.goto(`${study}&preview=production`, {
      waitUntil: "networkidle",
    })

    await expect(card(page)).toContainText("How do you say this in Spanish?")
    await expect(card(page)).toContainText("house")
    await expect(card(page)).not.toContainText("casa")
    const field = page.getByRole("textbox", { name: "Your answer" })
    await expect(field).toHaveAttribute("lang", "es")

    await field.fill("casa")
    await page.keyboard.press("Enter")

    await expect(page.getByText("Correct!")).toBeVisible()
    await expect(card(page)).toContainText("casa")
  })

  test("A picture card shows the picture alone, then the word", async ({
    page,
  }) => {
    await page.goto(`${study}&preview=picture`, { waitUntil: "networkidle" })

    await expect(card(page).getByRole("img", { name: "A house" })).toBeVisible()
    await expect(card(page)).toContainText("What's this in Spanish?")
    await expect(card(page)).not.toContainText("casa")

    await page.keyboard.press("Enter")

    await expect(card(page)).toContainText("casa")
    await expect(card(page).getByRole("img", { name: "A house" })).toHaveCount(
      0
    )
    await expectDefault(page, "Yes, I knew it")
  })

  test("Today's typing card is still see the word, type the meaning", async ({
    page,
  }) => {
    await page.goto(`${study}&preview=one-card`, { waitUntil: "networkidle" })

    await expect(card(page)).toContainText("What does this mean in English?")
    await expect(
      page.getByRole("textbox", { name: "Your answer" })
    ).toHaveAttribute("lang", "en")
    await expect(page.getByRole("button", { name: "Show answer" })).toHaveCount(
      0
    )
  })
})
