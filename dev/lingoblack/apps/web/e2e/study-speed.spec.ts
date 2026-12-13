import type { Locator, Page } from "@playwright/test"
import { expect, test } from "./api"

/**
 * Speed Review (#134): each review card has a countdown. Running out turns it over as missed, and it comes back.
 * Leaving the tab pauses it, so the card never waits, frozen, beside a dictionary. The clock is Playwright's.
 */
const speedReview = "/study/spanish-core-1000?mode=review&speed=true"

test.use({ api: { reviewsDue: true } })

function timer(page: Page): Locator {
  return page.getByRole("timer", { name: "Time left" })
}

function timeUp(page: Page): Locator {
  return page.getByText("Time's up!")
}

/** The card's own way to answer: a typed card can reveal, a flip card flips (#245). */
async function answerInTime(page: Page): Promise<void> {
  const reveal = page.getByRole("button", { name: "Reveal answer" })
  const flip = page.getByRole("button", { name: "Show answer" })
  await expect(reveal.or(flip)).toBeVisible()
  await ((await reveal.isVisible()) ? reveal : flip).click()
}

async function setTabHidden(page: Page, hidden: boolean): Promise<void> {
  await page.evaluate((value) => {
    Object.defineProperty(document, "hidden", {
      configurable: true,
      get: () => value,
    })
    document.dispatchEvent(new Event("visibilitychange"))
  }, hidden)
}

/** Every card's time is at most 20 s (`MAX_SPEED_REVIEW_MS`). */
const LONGEST_MS = 20_000

test.describe("Speed Review", () => {
  test.skip(({ isMobile }) => isMobile, "Runs once, in the desktop project.")

  test.beforeEach(async ({ page }) => {
    await page.clock.install()
    await page.goto(speedReview, { waitUntil: "networkidle" })
    await expect(timer(page)).toBeVisible()
  })

  test("a card whose time runs out turns over as missed, and comes back", async ({
    page,
    sentReviews,
  }) => {
    await expect(timer(page)).toHaveText(/^\d+s/)
    await page.clock.runFor(LONGEST_MS)

    await expect(timeUp(page)).toBeVisible()
    await expect(timer(page)).toHaveCount(0)
    // Missed is the only choice: Continue, and Enter takes it.
    const dock = page.getByRole("group", { name: "How did it go?" })
    await expect(dock.getByRole("button")).toHaveCount(1)
    await expect(dock.getByRole("button", { name: "Continue" })).toBeVisible()
    await expect(dock).toContainText(
      "You'll see this word again in this session."
    )
    await page.keyboard.press("Enter")

    // The next card has its own countdown.
    await expect(timeUp(page)).toHaveCount(0)
    await expect(timer(page)).toBeVisible()
    await expect.poll(() => sentReviews.length).toBe(1)
    const [review] = sentReviews
    expect(review?.outcome).toBe("missed")
    // The card's whole time, in whole seconds.
    expect(review?.durationMs).toBeGreaterThanOrEqual(4_000)
    expect(review?.durationMs).toBeLessThanOrEqual(LONGEST_MS)
    expect((review?.durationMs ?? 1) % 1_000).toBe(0)
  })

  test("an answer in time stops the countdown, and the usual choices follow", async ({
    page,
  }) => {
    await page.clock.runFor(1_000)
    await answerInTime(page)
    await page.clock.runFor(LONGEST_MS * 2)

    await expect(timeUp(page)).toHaveCount(0)
    await expect(
      page.getByRole("group", { name: "Did you know it?" }).getByRole("button")
    ).toHaveCount(4)
  })

  test("leaving the tab pauses it, and the countdown waits for the learner", async ({
    page,
  }) => {
    await page.clock.runFor(1_000)
    await setTabHidden(page, true)
    const paused = page.getByRole("region", { name: "Paused" })
    await expect(paused).toContainText(
      "Speed review pauses whenever you leave this tab."
    )
    await page.clock.runFor(5 * 60_000)
    await setTabHidden(page, false)

    // Coming back doesn't resume on its own: the learner does.
    await expect(paused).toBeVisible()
    await expect(timeUp(page)).toHaveCount(0)
    await paused.getByRole("button", { name: "Resume" }).click()
    await expect(paused).toHaveCount(0)
    await expect(timeUp(page)).toHaveCount(0)
    await expect(timer(page)).not.toHaveText(/^0s/)

    await page.clock.runFor(LONGEST_MS)
    await expect(timeUp(page)).toBeVisible()
  })
})

test.describe("Speed Review's way in", () => {
  test("the dashboard offers it beside Start review", async ({ page }) => {
    await page.goto("/dashboard", { waitUntil: "networkidle" })
    const speed = page.getByRole("link", { name: /^Try a speed review, / })
    await expect(speed).toHaveAttribute("href", /mode=review&speed=true/)

    await speed.click()
    await expect(timer(page)).toBeVisible()
  })

  test("a learn session has no countdown: new words take their time", async ({
    page,
  }) => {
    await page.goto("/study/spanish-core-1000?mode=learn&speed=true", {
      waitUntil: "networkidle",
    })
    await expect(
      page.getByRole("button", { name: "Next", exact: true })
    ).toBeVisible()
    await expect(timer(page)).toHaveCount(0)
  })

  test("an everyday review has no countdown", async ({ page }) => {
    await page.goto("/study/spanish-core-1000?mode=review", {
      waitUntil: "networkidle",
    })
    await expect(page.getByRole("region", { name: "Review" })).toBeVisible()
    await expect(timer(page)).toHaveCount(0)
  })
})
