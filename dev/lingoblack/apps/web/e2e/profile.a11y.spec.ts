import AxeBuilder from "@axe-core/playwright"
import type { Page } from "@playwright/test"
import { expect, test } from "./api"

type Theme = "light" | "dark"

const themes: Theme[] = ["light", "dark"]

async function openProfile(page: Page, theme: Theme): Promise<void> {
  await page.addInitScript((nextTheme) => {
    window.localStorage.setItem("theme", nextTheme)
  }, theme)
  await page.goto("/profile", { waitUntil: "load" })
  await expect(
    page.getByRole("heading", { level: 1, name: "Your profile" })
  ).toBeVisible()
}

async function expectNoViolations(page: Page): Promise<void> {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()

  expect(
    results.violations,
    results.violations
      .map(
        (violation) =>
          `${violation.id} (${violation.impact}): ${violation.help}\n` +
          violation.nodes
            .map((node) => `  - ${node.target.join(" ")}`)
            .join("\n")
      )
      .join("\n")
  ).toEqual([])
}

/** Every message the page can show: field errors on both forms, then a save. */
async function showFieldErrors(page: Page): Promise<void> {
  await page.getByLabel("Display name").fill("")
  await page.getByRole("button", { name: "Save name" }).click()
  await page.getByRole("button", { name: "Change password" }).click()
  await expect(page.locator("#name-error")).toBeVisible()
  await expect(page.locator("#newPassword-error")).toBeVisible()
}

async function saveBoth(page: Page): Promise<void> {
  await page.getByLabel("Display name").fill("Lucía")
  await page.getByRole("button", { name: "Save name" }).click()
  await page.getByLabel("Current password").fill("Correct-horse-battery")
  await page.getByLabel("New password").fill("Another-horse")
  await page.getByRole("button", { name: "Change password" }).click()
  await expect(page.getByRole("status")).toHaveCount(2)
  await expect(page.getByText("Password changed.")).toBeVisible()
}

test.describe("profile axe (WCAG 2.2 AA)", () => {
  test.describe("desktop", () => {
    test.skip(
      ({ isMobile }) => isMobile,
      "Phone coverage is the smoke path below."
    )

    for (const theme of themes) {
      test(`${theme} /profile`, async ({ page }) => {
        await openProfile(page, theme)
        await expectNoViolations(page)
      })

      test(`${theme} /profile with field errors`, async ({ page }) => {
        await openProfile(page, theme)
        await showFieldErrors(page)
        await expectNoViolations(page)
      })

      test(`${theme} /profile after saving both`, async ({ page }) => {
        await openProfile(page, theme)
        await saveBoth(page)
        await expectNoViolations(page)
      })
    }

    test.describe("refused by the server", () => {
      test.use({
        api: {
          renameRefusal: { status: 400, code: "NAME_RESERVED" },
          changePasswordRefusal: { status: 400, code: "INVALID_PASSWORD" },
        },
      })

      for (const theme of themes) {
        test(`${theme} /profile with both refusals`, async ({ page }) => {
          await openProfile(page, theme)
          await page.getByLabel("Display name").fill("Lucía")
          await page.getByRole("button", { name: "Save name" }).click()
          await page.getByLabel("Current password").fill("Not-mine")
          await page.getByLabel("New password").fill("Another-horse")
          await page.getByRole("button", { name: "Change password" }).click()
          await expect(page.getByRole("alert")).toHaveCount(2)
          await expectNoViolations(page)
        })
      }
    })
  })

  test.describe("phone smoke", () => {
    test.skip(({ isMobile }) => !isMobile, "Desktop runs every state above.")

    for (const theme of themes) {
      test(`${theme} /profile with field errors`, async ({ page }) => {
        await openProfile(page, theme)
        await showFieldErrors(page)
        await expectNoViolations(page)
      })
    }
  })
})
