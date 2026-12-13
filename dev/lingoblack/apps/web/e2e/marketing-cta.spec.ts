import type { Locator, Page } from "@playwright/test"
import { expect, test } from "./api"

/**
 * #198: the catalog is where every sign-up starts, so the marketing header
 * leads there too. A screen never shows two amber buttons.
 */

const headerButton = (page: Page): Locator =>
  page
    .locator("header nav")
    .first()
    .getByRole("link", { name: "Browse courses" })

test.describe("a visitor, on a desktop", () => {
  test.use({ api: { signedOut: true } })
  test.skip(({ isMobile }) => isMobile, "The phone menu is tested below.")

  test("the header's button waits until the hero's has scrolled away", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" })
    // The hero's button, the first of two (#292).
    const hero = page
      .getByRole("link", { name: "Pick your first course" })
      .first()
    await expect(hero).toBeVisible()
    await expect(headerButton(page)).toBeHidden()

    await page.locator("#features").scrollIntoViewIfNeeded()
    await expect(headerButton(page)).toBeVisible()
    await headerButton(page).click()
    await expect(page).toHaveURL(/\/courses$/)
  })

  test("the header's button steps aside for the closing band's (#292)", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" })
    const closing = page
      .getByRole("region", { name: /Your first word/ })
      .getByRole("link", { name: "Pick your first course" })
    await closing.scrollIntoViewIfNeeded()
    await expect(closing).toBeInViewport()
    await expect(headerButton(page)).toBeHidden()
  })

  test("other pages show it, and the catalog does not", async ({ page }) => {
    await page.goto("/about", { waitUntil: "networkidle" })
    await expect(headerButton(page)).toBeVisible()
    // One line, the same height as Sign in.
    const box = await headerButton(page).boundingBox()
    expect(box?.height).toBe(44)

    await page.goto("/courses", { waitUntil: "networkidle" })
    await expect(
      page.locator("header").getByRole("link", { name: "Browse courses" })
    ).toHaveCount(0)
  })
})

test.describe("a visitor, on a phone", () => {
  test.use({ api: { signedOut: true } })
  test.skip(({ isMobile }) => !isMobile, "The desktop header is tested above.")

  test("the open menu ends with the button", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" })
    await page.getByRole("button", { name: "Navigation menu" }).click()
    const button = page
      .locator("#mobile-nav")
      .getByRole("link", { name: "Browse courses" })
    await expect(button).toBeVisible()
    await button.click()
    await expect(page).toHaveURL(/\/courses$/)
  })
})

test.describe("a signed-in learner", () => {
  test("on the home page, the header adds no amber button at any scroll (#238)", async ({
    page,
  }) => {
    const headerAmber = page
      .locator("header")
      .getByRole("link", { name: /^(Browse courses|Go to your dashboard)$/ })
    await page.goto("/", { waitUntil: "networkidle" })
    await expect(
      page.getByRole("link", { name: "Go to your dashboard" }).first()
    ).toBeInViewport()
    await expect(headerAmber).toHaveCount(0)

    await page.locator("#features").scrollIntoViewIfNeeded()
    await expect(headerAmber).toHaveCount(0)
  })

  test("never sees it: the account menu is there instead", async ({ page }) => {
    await page.goto("/about", { waitUntil: "networkidle" })
    await expect(
      page.getByRole("button", { name: /^Account menu/ }).first()
    ).toBeVisible()
    await expect(
      page.locator("header").getByRole("link", { name: "Browse courses" })
    ).toHaveCount(0)
  })
})
