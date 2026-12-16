import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "./api"

/** #251: the phone top bar at the top of / and scrolled, in both themes. */
test.describe("phone top bar axe (WCAG 2.2 AA)", () => {
  test.use({ api: { signedOut: true } })
  test.skip(({ isMobile }) => !isMobile, "The phone bar only.")

  for (const theme of ["light", "dark"] as const) {
    for (const scrolled of [false, true]) {
      test(`${theme}, ${scrolled ? "scrolled" : "at the top"}`, async ({
        page,
      }) => {
        await page.addInitScript((nextTheme) => {
          window.localStorage.setItem("theme", nextTheme)
        }, theme)
        await page.goto("/", { waitUntil: "networkidle" })
        if (scrolled) {
          await page.locator("#features").scrollIntoViewIfNeeded()
          await expect(
            page
              .locator("header > div")
              .getByRole("link", { name: "LingoBlack" })
          ).toBeVisible()
        }
        const results = await new AxeBuilder({ page })
          .include("header")
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
          .analyze()
        expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([])
      })
    }
  }
})
