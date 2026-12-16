import AxeBuilder from "@axe-core/playwright"
import type { Page } from "@playwright/test"
import { expect, test } from "./api"
import { demoSteps, openAccountMenu, openHomeAt } from "./home"

/** The homepage (#292): every step of its demo, in both themes, as a visitor; one signed-in pass for the account menu. */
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

test.describe("homepage axe (WCAG 2.2 AA), visitor", () => {
  test.use({ api: { signedOut: true } })

  for (const theme of ["light", "dark"] as const) {
    for (const step of demoSteps) {
      test(`${theme} / with the demo at ${step}`, async ({ page }) => {
        await page.addInitScript((nextTheme) => {
          window.localStorage.setItem("theme", nextTheme)
        }, theme)
        await openHomeAt(page, step)
        await expectNoViolations(page)
      })
    }
  }
})

test.describe("homepage axe (WCAG 2.2 AA), learner", () => {
  test("light / with the account menu open", async ({ page }) => {
    await openHomeAt(page, "meet")
    await openAccountMenu(page)
    await expectNoViolations(page)
  })
})
