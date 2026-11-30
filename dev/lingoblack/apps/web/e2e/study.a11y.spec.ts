import AxeBuilder from "@axe-core/playwright"
import type { Page } from "@playwright/test"
import { expect, test } from "./api"
import { studyPreviewNames } from "../src/routes/_session/-components/study-previews"

type Theme = "light" | "dark"

const themes: Theme[] = ["light", "dark"]

/** A study session plus every `?preview=` snapshot from #49: prompts, verdicts, and the session lifecycle. */
const base = "/study/spanish-core-1000?mode=learn"
const paths = [
  base,
  ...studyPreviewNames.map((name) => `${base}&preview=${name}`),
]

async function openSession(
  page: Page,
  path: string,
  theme: Theme
): Promise<void> {
  await page.addInitScript((nextTheme) => {
    window.localStorage.setItem("theme", nextTheme)
  }, theme)
  await page.goto(path, { waitUntil: "load" })
  await expect(page.locator("main")).toBeVisible()
}

async function expectNoViolations(page: Page): Promise<void> {
  // Answer previews fade in; wait for CSS animations so axe reads final colors.
  await page
    .locator("main")
    .evaluate(async (root) => {
      await Promise.all(
        root
          .getAnimations({ subtree: true })
          .map((animation) => animation.finished)
      )
    })
    .catch(() => undefined)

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

test.describe("study session axe (WCAG 2.2 AA)", () => {
  test.describe("desktop", () => {
    test.skip(
      ({ isMobile }) => isMobile,
      "Phone coverage is the smoke path below."
    )

    for (const theme of themes) {
      for (const path of paths) {
        test(`${theme} ${path}`, async ({ page }) => {
          await openSession(page, path, theme)
          await expectNoViolations(page)
        })
      }
    }
  })

  test.describe("phone smoke", () => {
    test.skip(({ isMobile }) => !isMobile, "Desktop covers the full matrix.")

    test("light default session", async ({ page }) => {
      await openSession(page, base, "light")
      await expectNoViolations(page)
    })
  })
})
