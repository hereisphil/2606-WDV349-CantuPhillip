import AxeBuilder from "@axe-core/playwright"
import type { Page } from "@playwright/test"
import { expect, test } from "./api"
import { catalogPreviewNames } from "../src/routes/_catalog/-components/catalog-previews"
import { overviewPreviewNames } from "../src/routes/_catalog/-components/overview-previews"

/** The public catalog (#174): every preview as a visitor; learner smoke for app chrome. */
const visitorPaths = [
  "/courses",
  "/courses?language=ja",
  ...catalogPreviewNames.map((name) => `/courses?preview=${name}`),
  "/courses/spanish-core-1000",
  "/courses/nope",
  ...overviewPreviewNames.map(
    (name) => `/courses/spanish-core-1000?preview=${name}`
  ),
]

/** App shell around the catalog: list + one overview. Full matrix stays on visitor. */
const learnerPaths = ["/courses", "/courses/spanish-core-1000"]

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

test.describe("catalog axe (WCAG 2.2 AA), visitor", () => {
  test.use({ api: { signedOut: true } })

  test.describe("desktop", () => {
    test.skip(
      ({ isMobile }) => isMobile,
      "Phone coverage is the smoke path below."
    )

    for (const theme of ["light", "dark"] as const) {
      for (const path of visitorPaths) {
        test(`${theme} ${path}`, async ({ page }) => {
          await page.addInitScript((nextTheme) => {
            window.localStorage.setItem("theme", nextTheme)
          }, theme)
          await page.goto(path, { waitUntil: "load" })
          await expect(page.locator("main")).toBeVisible()
          await expectNoViolations(page)
        })
      }
    }
  })

  test.describe("phone smoke", () => {
    test.skip(({ isMobile }) => !isMobile, "Desktop covers the full matrix.")

    test("light /courses", async ({ page }) => {
      await page.addInitScript(() => {
        window.localStorage.setItem("theme", "light")
      })
      await page.goto("/courses", { waitUntil: "load" })
      await expect(page.locator("main")).toBeVisible()
      await expectNoViolations(page)
    })
  })
})

test.describe("catalog axe (WCAG 2.2 AA), learner", () => {
  test.use({ api: { signedOut: false } })
  test.skip(({ isMobile }) => isMobile, "App-chrome smoke is desktop-only.")

  for (const theme of ["light", "dark"] as const) {
    for (const path of learnerPaths) {
      test(`${theme} ${path}`, async ({ page }) => {
        await page.addInitScript((nextTheme) => {
          window.localStorage.setItem("theme", nextTheme)
        }, theme)
        await page.goto(path, { waitUntil: "load" })
        await expect(page.locator("main")).toBeVisible()
        await expectNoViolations(page)
      })
    }
  }
})
