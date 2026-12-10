import type { Locator, Page } from "@playwright/test"
import { expect, test } from "./api"

/**
 * #251: on a phone, the home hero shows the logo, so the top bar's brand mark
 * waits until the hero's has scrolled away, then shows in full in Theme's place.
 */

const bar = (page: Page): Locator => page.locator("header > div")
const barMark = (page: Page): Locator =>
  bar(page).getByRole("link", { name: "LingoBlack" })
const barTheme = (page: Page): Locator =>
  bar(page).getByRole("button", { name: "Theme" })
const word = (page: Page): Locator => barMark(page).locator("[translate=no]")

async function scrollDown(page: Page): Promise<void> {
  await page.locator("#features").scrollIntoViewIfNeeded()
  await expect(barMark(page)).toBeVisible()
}

test.describe("the phone top bar", () => {
  test.use({ api: { signedOut: true } })
  test.skip(({ isMobile }) => !isMobile, "Desktop keeps its bar (#251).")

  test("hides its mark while the hero's logo shows, then comes back", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" })
    // Hidden from everyone the same way: unseen, and out of the tab order.
    await expect(barMark(page)).toHaveCount(0)
    const slot = bar(page).locator("a").first()
    await expect(slot).toHaveAttribute("inert", "")
    await expect(slot).toHaveCSS("visibility", "hidden")
    const box = await slot.boundingBox()
    expect(box?.height).toBeGreaterThanOrEqual(44)

    await scrollDown(page)
    // Same place: the bar doesn't jump.
    const shown = await barMark(page).boundingBox()
    expect(shown?.x).toBe(box?.x)
    expect(shown?.y).toBe(box?.y)
  })

  test("scrolled, shows the full mark and drops Theme", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" })
    await expect(barTheme(page)).toBeVisible()

    await scrollDown(page)
    await expect(word(page)).toBeVisible()
    await expect(word(page)).not.toHaveClass(/sr-only/)
    await expect(barTheme(page)).toHaveCount(0)
    // A 44 px target that holds the whole mark.
    const target = await barMark(page).boundingBox()
    const mark = await word(page).boundingBox()
    expect(target?.height).toBeGreaterThanOrEqual(44)
    expect((target?.x ?? 0) + (target?.width ?? 0)).toBeGreaterThanOrEqual(
      (mark?.x ?? 0) + (mark?.width ?? 0)
    )

    await page.evaluate(() => window.scrollTo(0, 0))
    await expect(barTheme(page)).toBeVisible()
    await expect(barMark(page)).toHaveCount(0)
  })

  test("Theme stays reachable from the open menu", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" })
    await scrollDown(page)
    await page.getByRole("button", { name: "Navigation menu" }).click()
    await expect(barMark(page)).toBeVisible()
    await barTheme(page).click()
    await expect(
      page.getByRole("menuitemradio", { name: "Dark" })
    ).toBeVisible()
  })

  test("a tap on the mark goes back to the top, and stays on /", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" })
    await scrollDown(page)
    await barMark(page).click()
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
    await expect(page).toHaveURL(/\/$/)
    await expect(barTheme(page)).toBeVisible()
  })

  test("with reduced motion, it jumps to the top at once", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.goto("/", { waitUntil: "networkidle" })
    await scrollDown(page)
    await expect(barMark(page)).toHaveCSS("transition-property", "none")
    await barMark(page).click()
    expect(await page.evaluate(() => window.scrollY)).toBe(0)
  })

  test("shows its mark on pages with no hero", async ({ page }) => {
    await page.goto("/about", { waitUntil: "networkidle" })
    await expect(barMark(page)).toBeVisible()
  })

  for (const width of [320, 375, 414]) {
    test(`Sign in stays on one line at ${width} px, at the top and scrolled`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 })
      const signIn = bar(page).getByRole("link", { name: "Sign in" })
      for (const path of ["/", "/about"]) {
        await page.goto(path, { waitUntil: "networkidle" })
        expect((await signIn.boundingBox())?.height).toBe(44)
        await page.evaluate(() => window.scrollTo(0, 900))
        await expect(barTheme(page)).toHaveCount(0)
        expect((await signIn.boundingBox())?.height).toBe(44)
        // Nothing in the bar spills past the screen's edge.
        const scrollWidth = await page.evaluate(
          () => document.documentElement.scrollWidth
        )
        expect(scrollWidth).toBe(width)
      }
    })
  }
})
