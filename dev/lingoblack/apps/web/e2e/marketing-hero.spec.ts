import type { Locator, Page } from "@playwright/test"
import { expect, test } from "./api"

/**
 * #238: the home hero's amber button. A visitor picks a first course; a
 * signed-in learner goes back to their dashboard. `/` never redirects.
 */

const hint = "See every course first. No account needed."
const howItWorks = (page: Page): Locator =>
  page.getByRole("link", { name: "See how it works" })

/** Holds `GET /api/auth/get-session` until the returned function is called. */
async function holdSession(page: Page): Promise<() => void> {
  let release = (): void => {}
  const held = new Promise<void>((resolve) => {
    release = resolve
  })
  // Added after the fixture's stub, so it runs first, then hands over to it.
  await page.route(/\/api\/auth\/get-session$/, async (route) => {
    await held
    await route.fallback()
  })
  return release
}

test.describe("a visitor", () => {
  test.use({ api: { signedOut: true } })

  test("picks a first course, as before", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" })
    const button = page.getByRole("link", { name: "Pick your first course" })
    await expect(button).toBeVisible()
    await expect(button).toHaveAttribute("href", "/courses")
    await expect(button).toHaveAccessibleDescription(hint)
    await expect(page.getByText(hint)).toBeVisible()
    await expect(
      page.getByRole("link", { name: "Go to your dashboard" })
    ).toHaveCount(0)

    await button.click()
    await expect(page).toHaveURL(/\/courses$/)
  })

  test("nothing moves while the session loads", async ({ page }) => {
    const release = await holdSession(page)
    await page.goto("/")
    await expect(howItWorks(page)).toBeVisible()
    const before = await howItWorks(page).boundingBox()
    // Held unseen: no button to press before the page knows who's here.
    await expect(
      page.getByRole("link", { name: "Pick your first course" })
    ).toBeHidden()

    release()
    await expect(
      page.getByRole("link", { name: "Pick your first course" })
    ).toBeVisible()
    expect(await howItWorks(page).boundingBox()).toEqual(before)
  })
})

test.describe("a signed-in learner", () => {
  test("goes back to their dashboard, with no hint", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" })
    // The session doesn't redirect: the marketing page stays.
    await expect(page).toHaveURL(/\/$/)
    const button = page.getByRole("link", { name: "Go to your dashboard" })
    await expect(button).toBeVisible()
    await expect(button).toHaveAttribute("href", "/dashboard")
    await expect(page.getByText(hint)).toBeHidden()
    await expect(
      page.getByRole("link", { name: "Pick your first course" })
    ).toHaveCount(0)

    await button.click()
    await expect(page).toHaveURL(/\/dashboard$/)
  })

  test("nothing moves while the session loads", async ({ page }) => {
    const release = await holdSession(page)
    await page.goto("/")
    await expect(howItWorks(page)).toBeVisible()
    const before = await howItWorks(page).boundingBox()

    release()
    await expect(
      page.getByRole("link", { name: "Go to your dashboard" })
    ).toBeVisible()
    expect(await howItWorks(page).boundingBox()).toEqual(before)
  })
})
