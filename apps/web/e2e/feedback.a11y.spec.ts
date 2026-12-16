import AxeBuilder from "@axe-core/playwright"
import type { Locator, Page } from "@playwright/test"
import { expect, test } from "./api"
import { DASHBOARD, openFeedback, SESSION } from "./feedback"

/** The Send feedback dialog (#243), open, sent and failed, in both themes. */

type Theme = "light" | "dark"
const themes: Theme[] = ["light", "dark"]

async function openOn(
  page: Page,
  path: string,
  theme: Theme
): Promise<Locator> {
  await page.addInitScript((nextTheme) => {
    window.localStorage.setItem("theme", nextTheme)
  }, theme)
  await page.goto(path, { waitUntil: "networkidle" })
  return openFeedback(page)
}

async function expectNoViolations(page: Page, dialog: Locator): Promise<void> {
  // The dialog fades in; axe reads colors once it has finished.
  await dialog.evaluate(async (root) => {
    await Promise.all(
      root
        .getAnimations({ subtree: true })
        .map((animation) => animation.finished)
    )
  })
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

test.describe("Send feedback axe (WCAG 2.2 AA)", () => {
  for (const theme of themes) {
    for (const path of [DASHBOARD, SESSION]) {
      test(`${theme} open on ${path}`, async ({ page }) => {
        const dialog = await openOn(page, path, theme)
        await dialog.getByText("Okay", { exact: true }).click()
        await expectNoViolations(page, dialog)
      })
    }

    test(`${theme} sent`, async ({ page }) => {
      const dialog = await openOn(page, DASHBOARD, theme)
      await dialog.getByLabel("Your note").fill("Thanks!")
      await dialog.getByRole("button", { name: "Send" }).click()
      await expect(dialog.getByRole("status")).not.toHaveText("")
      await expectNoViolations(page, dialog)
    })

    test.describe(`${theme} failed`, () => {
      test.use({ api: { feedbackFail: true } })

      test("keeps the note", async ({ page }) => {
        const dialog = await openOn(page, DASHBOARD, theme)
        await dialog.getByLabel("Your note").fill("Hello")
        await dialog.getByRole("button", { name: "Send" }).click()
        await dialog.getByRole("alert").waitFor()
        await expectNoViolations(page, dialog)
      })
    })
  }
})
