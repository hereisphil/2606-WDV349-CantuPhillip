import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "./api"

/** The 404 page and its easter egg: Zamenhof's proverb, in Esperanto (#215). */
test.use({ api: { signedOut: true } })

const path = "/no-such-page"

test("says the page is missing and offers the way home", async ({ page }) => {
  await page.goto(path, { waitUntil: "networkidle" })

  await expect(page.locator("main h1")).toHaveText("Page not found")
  await expect(page.getByRole("link", { name: "Go to home" })).toHaveAttribute(
    "href",
    "/"
  )
})

test("shows the proverb in Esperanto, translated, with its source", async ({
  page,
}) => {
  await page.goto(path, { waitUntil: "networkidle" })

  const proverb = page.locator('blockquote[lang="eo"]')
  await expect(proverb).toHaveText("Forĝu feron dum ĝi estas varmega.")
  await expect(proverb).toHaveAttribute("translate", "no")
  await expect(page.getByText("Forge the iron while it is hot.")).toBeVisible()
  await expect(
    page.getByRole("link", { name: "Proverbaro Esperanta" })
  ).toHaveAttribute(
    "href",
    "https://en.wikipedia.org/wiki/Proverbaro_Esperanta"
  )
})

for (const theme of ["light", "dark"] as const) {
  test(`axe (WCAG 2.2 AA), ${theme}`, async ({ page }) => {
    await page.addInitScript((nextTheme) => {
      window.localStorage.setItem("theme", nextTheme)
    }, theme)
    await page.goto(path, { waitUntil: "networkidle" })
    await expect(page.locator("main h1")).toBeVisible()

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze()
    expect(
      results.violations.map(
        (violation) => `${violation.id}: ${violation.help}`
      )
    ).toEqual([])
  })
}
