import AxeBuilder from "@axe-core/playwright"
import type { Page } from "@playwright/test"
import { expect, test } from "./api"
import {
  signInPreviewNames,
  signUpPreviewNames,
} from "../src/routes/_auth/-components/auth-previews"

const redirect = `redirect=${encodeURIComponent("/study/spanish-core-1000?mode=learn")}`

/** Sign-up and sign-in (#293): each page as a visitor sees it, and every `?preview=` state. */
const paths = [
  `/signup?${redirect}`,
  ...signUpPreviewNames.map((name) => `/signup?${redirect}&preview=${name}`),
  // No course: the hero side's general version.
  `/signup?preview=invite-invalid`,
  "/signin",
  `/signin?${redirect}`,
  ...signInPreviewNames.map((name) => `/signin?${redirect}&preview=${name}`),
  // Confirming an email and resetting a password (#175).
  `/check-inbox?${redirect}`,
  "/forgot-password",
  "/reset-password?token=e2e-token",
  "/reset-password?error=INVALID_TOKEN",
  "/email-confirmed",
  "/email-confirmed?error=TOKEN_EXPIRED",
]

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

test.describe("auth axe (WCAG 2.2 AA)", () => {
  test.use({ api: { signedOut: true } })

  for (const theme of ["light", "dark"] as const) {
    for (const path of paths) {
      test(`${theme} ${path}`, async ({ page }) => {
        await page.addInitScript((nextTheme) => {
          window.localStorage.setItem("theme", nextTheme)
        }, theme)
        await page.goto(path, { waitUntil: "load" })
        // Every auth page has its heading; not all have a form (#175).
        await expect(page.locator("main h1")).toBeVisible()
        await expectNoViolations(page)
      })
    }
  }
})
