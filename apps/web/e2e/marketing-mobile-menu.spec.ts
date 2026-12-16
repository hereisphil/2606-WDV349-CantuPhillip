import type { Locator, Page } from "@playwright/test"
import { expect, test } from "./api"

/**
 * #123: on a phone, the menu fades in, and fades out before it leaves the
 * page, whether the button, Escape or a link closes it.
 */

const menuButton = (page: Page): Locator =>
  page.getByRole("button", { name: "Navigation menu" })
const panel = (page: Page): Locator => page.locator("#mobile-nav")

/** The panel's running opacity fades, read as soon as the page can paint. */
async function opacityFades(page: Page): Promise<number> {
  return panel(page).evaluate(async (nav) => {
    await new Promise(requestAnimationFrame)
    return nav
      .getAnimations()
      .filter(
        (animation) =>
          animation instanceof CSSTransition &&
          animation.transitionProperty === "opacity"
      ).length
  })
}

async function openMenu(page: Page): Promise<void> {
  await menuButton(page).click()
  await expect(panel(page)).toHaveCSS("opacity", "1")
}

/** Right after it closes the panel is still there, fading and out of reach. */
async function expectFadingOut(page: Page): Promise<void> {
  await expect(panel(page)).toHaveAttribute("inert", "")
  expect(await opacityFades(page)).toBe(1)
  await expect(panel(page)).toHaveCount(0)
}

test.describe("the phone menu", () => {
  test.use({ api: { signedOut: true } })
  test.skip(({ isMobile }) => !isMobile, "Desktop has no menu button.")

  test.beforeEach(async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" })
  })

  test("fades in under the bar and fills the rest of the screen", async ({
    page,
  }) => {
    await menuButton(page).click()
    expect(await opacityFades(page)).toBe(1)
    await expect(panel(page)).toHaveCSS("opacity", "1")

    const bar = await page.getByRole("banner").boundingBox()
    const box = await panel(page).boundingBox()
    const height = page.viewportSize()?.height
    expect(box?.y).toBe((bar?.y ?? 0) + (bar?.height ?? 0))
    expect((box?.y ?? 0) + (box?.height ?? 0)).toBe(height)
  })

  test("fades out when the button closes it", async ({ page }) => {
    await openMenu(page)
    await menuButton(page).click()
    await expect(menuButton(page)).toHaveAttribute("aria-expanded", "false")
    // The page stays still until the panel has gone.
    expect(await page.evaluate(() => document.body.style.overflow)).toBe(
      "hidden"
    )
    await expectFadingOut(page)
    expect(await page.evaluate(() => document.body.style.overflow)).not.toBe(
      "hidden"
    )
  })

  test("fades out when Escape closes it", async ({ page }) => {
    await openMenu(page)
    await page.keyboard.press("Escape")
    await expectFadingOut(page)
  })

  test("fades out when a link closes it", async ({ page }) => {
    await openMenu(page)
    await panel(page).getByRole("link", { name: "About" }).click()
    await expect(page).toHaveURL(/\/about$/)
    await expectFadingOut(page)
  })

  test("tapped again mid-fade, it comes back", async ({ page }) => {
    await openMenu(page)
    await menuButton(page).click()
    await menuButton(page).click()
    await expect(menuButton(page)).toHaveAttribute("aria-expanded", "true")
    await expect(panel(page)).not.toHaveAttribute("inert")
    await expect(panel(page)).toHaveCSS("opacity", "1")
  })

  test("with reduced motion, it comes and goes at once", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" })
    await menuButton(page).click()
    await expect(panel(page)).toHaveCSS("transition-property", "none")
    await expect(panel(page)).toHaveCSS("opacity", "1")

    await menuButton(page).click()
    expect(await page.locator("#mobile-nav").count()).toBe(0)
  })
})
