import type { Locator, Page } from "@playwright/test"
import { expect, test } from "./api"

/**
 * #251: on a phone, the home hero shows the logo, so the top bar's brand mark
 * waits until the hero's has scrolled away. It keeps its place meanwhile.
 */

const barMark = (page: Page): Locator =>
  page.locator("header > div").getByRole("link", { name: "LingoBlack" })

test.describe("the phone top bar's brand mark", () => {
  test.use({ api: { signedOut: true } })
  test.skip(({ isMobile }) => !isMobile, "Desktop keeps its mark (#251).")

  test("hides while the hero's logo shows, then comes back", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" })
    // Hidden from everyone the same way: unseen, and out of the tab order.
    await expect(barMark(page)).toHaveCount(0)
    const slot = page.locator("header > div > a").first()
    await expect(slot).toHaveAttribute("inert", "")
    await expect(slot).toHaveCSS("visibility", "hidden")
    const box = await slot.boundingBox()
    expect(box?.height).toBeGreaterThanOrEqual(44)

    await page.locator("#features").scrollIntoViewIfNeeded()
    await expect(barMark(page)).toBeVisible()
    expect(await barMark(page).boundingBox()).toEqual(box)
  })

  test("shows in the open menu, which covers the hero", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" })
    await page.getByRole("button", { name: "Navigation menu" }).click()
    await expect(barMark(page)).toBeVisible()
  })

  test("shows on pages with no hero", async ({ page }) => {
    await page.goto("/about", { waitUntil: "networkidle" })
    await expect(barMark(page)).toBeVisible()
  })
})
