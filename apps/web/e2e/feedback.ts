import type { Locator, Page } from "@playwright/test"

/** Where a tester sends feedback from: the app's account menu, or a session's header. */
export const DASHBOARD = "/dashboard"
export const SESSION = "/study/spanish-core-1000?mode=learn"

/** Opens Send feedback the way a tester would on `page`'s current screen. */
export async function openFeedback(page: Page): Promise<Locator> {
  if (new URL(page.url()).pathname.startsWith("/study/")) {
    await page.getByRole("button", { name: "Feedback", exact: true }).click()
  } else {
    // The phone header and the sidebar each have one; only one shows.
    await page
      .getByRole("button", { name: /^Account menu/ })
      .filter({ visible: true })
      .click()
    await page.getByRole("menuitem", { name: "Send feedback" }).click()
  }
  const dialog = page.getByRole("dialog", { name: "Send feedback" })
  await dialog.getByLabel("Your note").waitFor()
  return dialog
}
