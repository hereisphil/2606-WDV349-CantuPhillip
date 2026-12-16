import type { Page } from "@playwright/test"
import { expect, test } from "./api"

// Every page with a keyboard alone (#113): each Tab stop is named, on screen, uncovered and outlined.
// Tab order and what each control does live in the page's own spec (catalog-keyboard, study-dock).

type Stop = {
  /** The aria snapshot's first line, such as `link "Dashboard"`. */
  label: string
  named: boolean
  onScreen: boolean
  /** Nothing sticky (the header, the outcome dock) covers it: WCAG 2.4.11. */
  uncovered: boolean
  outlined: boolean
}

/** What has focus now, or `null` when focus is back on the page itself. */
async function stop(page: Page): Promise<Stop | null> {
  const atPage = await page.evaluate(
    () =>
      document.activeElement === null ||
      document.activeElement === document.body
  )
  if (atPage) return null

  const element = page.locator(":focus")
  const snapshot = await element.ariaSnapshot()
  // YAML quotes a line with a colon in it: `- 'button "Language: All"'`.
  const label = (snapshot.split("\n")[0] ?? "")
    .replace(/^- /, "")
    .replace(/^'(.*)'$/, "$1")
    .replace(/:$/, "")
  const looks = await element.evaluate((node) => {
    const box = node.getBoundingClientRect()
    // The outline may sit on the element or on a row that wraps it (catalog rows).
    let outlined = false
    for (
      let at: Element | null = node;
      at !== null && !outlined;
      at = at.parentElement
    ) {
      const style = getComputedStyle(at)
      outlined =
        style.outlineStyle !== "none" &&
        Number.parseFloat(style.outlineWidth) >= 2
    }
    return {
      // The snapshot has no role for <summary>; its text is its name.
      summary: node.tagName === "SUMMARY" && node.textContent.trim() !== "",
      onScreen:
        box.width > 0 &&
        box.height > 0 &&
        box.bottom > 0 &&
        box.top < window.innerHeight,
      uncovered: (() => {
        const top = document.elementFromPoint(
          box.left + box.width / 2,
          box.top + box.height / 2
        )
        return top !== null && (node.contains(top) || top.contains(node))
      })(),
      outlined,
    }
  })
  const { summary, ...seen } = looks
  // A name follows the role in quotes: `button "Reveal answer"`.
  return { label, named: summary || /^[\w-]+ "[^"]+"/.test(label), ...seen }
}

/** Tabs through the whole page once, from the top, until focus leaves it. A study preview's switcher alone is over 80 stops. */
async function walk(page: Page, limit = 120): Promise<Stop[]> {
  // A revealed card moves focus mid-page. Tab past the end first, so the walk starts at the top.
  for (let presses = 0; (await stop(page)) !== null; presses += 1) {
    if (presses === limit) throw new Error("Tab never left the page")
    await page.keyboard.press("Tab")
  }

  const stops: Stop[] = []
  for (let presses = 0; presses < limit; presses += 1) {
    await page.keyboard.press("Tab")
    const now = await stop(page)
    if (now === null) return stops
    stops.push(now)
  }
  throw new Error(`Tab never left the page: a focus trap after ${limit} stops`)
}

async function expectEveryStopUsable(page: Page, path: string): Promise<void> {
  await page.goto(path)
  await expect(page.locator("main, [role=main]").first()).toBeVisible()
  // Wait for data-driven controls before walking.
  await page.waitForLoadState("networkidle")

  const stops = await walk(page)
  expect(stops.length, "Tab reaches at least one control").toBeGreaterThan(0)
  for (const { label, named, onScreen, uncovered, outlined } of stops) {
    expect.soft(named, `${label} has an accessible name`).toBe(true)
    expect.soft(onScreen, `${label} is on screen when focused`).toBe(true)
    expect.soft(uncovered, `${label} is not under a sticky bar`).toBe(true)
    expect.soft(outlined, `${label} shows the focus outline`).toBe(true)
  }
}

test.describe("every stop on every page", () => {
  test.skip(({ isMobile }) => isMobile, "Keyboards: the desktop project.")

  test.describe("signed out", () => {
    test.use({ api: { signedOut: true } })

    for (const path of [
      "/",
      "/courses",
      "/courses/spanish-core-1000",
      "/signin",
      // Sign-up opens only from a course (#198).
      "/signup?redirect=%2Fstudy%2Fspanish-core-1000%3Fmode%3Dlearn",
      "/privacy",
      "/terms",
    ]) {
      test(path, async ({ page }) => {
        await expectEveryStopUsable(page, path)
      })
    }
  })

  test.describe("signed in", () => {
    for (const path of [
      "/dashboard",
      "/courses",
      "/courses/spanish-core-1000",
      "/settings",
      "/profile",
      // A prompt, a revealed card, a typed answer with the outcome dock, and the summary.
      "/study/spanish-core-1000?mode=learn",
      "/study/spanish-core-1000?mode=learn&preview=mnemonic-image",
      "/study/spanish-core-1000?mode=learn&preview=wrong",
      "/study/spanish-core-1000?mode=learn&preview=complete",
    ]) {
      test(path, async ({ page }) => {
        await expectEveryStopUsable(page, path)
      })
    }
  })
})
