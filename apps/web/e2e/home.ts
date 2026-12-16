import type { Page } from "@playwright/test"
import { expect } from "./api"

/** The homepage demo's steps (#292), as `wordDemoReducer` names them. */
export const demoSteps = ["meet", "flipped", "picked"] as const
export type DemoStep = (typeof demoSteps)[number]

/**
 * Opens "/" and walks the demo card to `step`. Buttons are found by where they sit, not by name, so it
 * works under `?pseudo=`. Reduced motion, so sections that ease in are measured as they end up.
 */
export async function openHomeAt(
  page: Page,
  step: DemoStep,
  query = ""
): Promise<void> {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto(`/${query}`, { waitUntil: "networkidle" })
  const card = page.locator("[aria-labelledby=word-demo-title]")
  if (step !== "meet") {
    await card.locator("[data-step=meet] button:not([aria-label])").click()
  }
  if (step === "picked") {
    // The third answer, "Yes, I knew it".
    await card.locator("[data-step=flipped] [role=group] button").nth(2).click()
  }
  await expect(card.locator(`[data-step=${step}]`)).not.toHaveAttribute("inert")
}

/** Opens the header's account menu and waits out its 100 ms zoom, which would measure its rows at 95%. */
export async function openAccountMenu(page: Page): Promise<void> {
  await page
    .getByRole("banner")
    .getByRole("button", { name: /^Account menu/ })
    .filter({ visible: true })
    .click()
  const menu = page.getByRole("menu")
  await expect(menu.getByRole("menuitem", { name: "Sign out" })).toBeVisible()
  await menu.evaluate((element) =>
    Promise.all(
      element
        .getAnimations({ subtree: true })
        .map((animation) => animation.finished)
    )
  )
}
