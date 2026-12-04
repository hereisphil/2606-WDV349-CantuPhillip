import type { Page } from "@playwright/test"
import { expect } from "./api"

// A learn session meets its new words, then practices them shuffled (#241).

/** Practice keeps course order: Fisher–Yates leaves items in place when every pick is the last. */
export async function keepPracticeOrder(page: Page): Promise<void> {
  await page.addInitScript(() => {
    Math.random = () => 1 - Number.EPSILON
  })
}

/** Presses Next through every word being met, until the first practice card. */
export async function meetWords(page: Page): Promise<void> {
  const next = page.getByRole("button", { name: "Next", exact: true })
  await expect(page.locator("#session-mode")).toBeVisible()
  while (await next.isVisible()) {
    const label = await page.locator("#session-mode").textContent()
    await next.click()
    await expect(page.locator("#session-mode")).not.toHaveText(label ?? "")
  }
  await expect(page.locator("#session-mode")).toHaveText("Practice")
}

/** Opens a learn session at its first practice card, words in course order. */
export async function openPractice(page: Page, path: string): Promise<void> {
  await keepPracticeOrder(page)
  await page.goto(path, { waitUntil: "networkidle" })
  await meetWords(page)
}
