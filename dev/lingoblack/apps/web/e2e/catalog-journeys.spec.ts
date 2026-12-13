import type { Page } from "@playwright/test"
import { expect, test } from "./api"
import { meetWords } from "./study"

const INVITE = "7K3QM9XW2HJ5RTV8BNCF4PZ6YD"

/**
 * #174's two journeys, as a new learner with an empty dashboard. The API
 * stand-in adds courses as `apps/api` does: by button, or by a first review.
 */

const hero = "section[aria-labelledby=study-hero-heading]"

/** From a course page, through Start learning and the sign-up form. */
async function signUpFromCourse(page: Page): Promise<void> {
  await page.goto(`/courses/spanish-core-1000?invite=${INVITE}`, {
    waitUntil: "networkidle",
  })
  await page
    .locator("main")
    .getByRole("link", { name: "Start learning", exact: true })
    .click()
  await page.getByLabel("Display name").fill("Ana")
  await page.getByLabel("Email address").fill("ana@example.com")
  await page.getByLabel("Password").fill("Correct-horse-battery!")
  await page.getByRole("checkbox", { name: /13 or older/ }).check()
  await page.getByRole("button", { name: "Create account" }).click()
}

test.describe("signed in, a new learner", () => {
  test.use({ api: { newLearner: true } })

  test("browses, opens a course, adds it, and finds it on the dashboard", async ({
    page,
  }) => {
    // An empty dashboard sends them to the catalog.
    await page.goto("/dashboard", { waitUntil: "networkidle" })
    await expect(page.locator(hero)).toContainText("Pick your first course")
    await page
      .locator(hero)
      .getByRole("link", { name: "Find a course" })
      .click()

    // Browse, and open a course.
    await expect(page).toHaveURL(/\/courses$/)
    await page.getByRole("link", { name: "Portuguese Essentials" }).click()
    await expect(page.locator("main h1")).toHaveText("Portuguese Essentials")

    // Add it, and stay on its page.
    await page.getByRole("button", { name: "Add to my courses" }).click()
    await expect(page.getByRole("status")).toContainText(
      "Added to your dashboard."
    )
    await expect(page.locator("main")).toContainText("Added")

    // The dashboard now leads with it.
    await page.getByRole("link", { name: "Go to dashboard" }).click()
    await expect(page).toHaveURL(/\/dashboard$/)
    await expect(page.locator(hero)).toContainText("Portuguese Essentials")
    await expect(
      page.locator(hero).getByRole("link", { name: "Start learning" })
    ).toBeVisible()
  })
})

test.describe("signed out, a visitor", () => {
  test.use({ api: { newLearner: true, signedOut: true } })

  test("browses, starts a course, signs up, lands in it, and finds it on the dashboard", async ({
    page,
    sentReviews,
  }) => {
    // They came from an invite link (#191). The home page's main button opens
    // the public catalog. Then open a course.
    await page.goto(`/?invite=${INVITE}`)
    await page
      .getByRole("link", { name: "Pick your first course" })
      .first()
      .click()
    await expect(page).toHaveURL(/\/courses$/)
    await page.getByRole("link", { name: "Spanish Core 1000" }).click()
    await expect(page.locator("main h1")).toHaveText("Spanish Core 1000")

    // Start learning asks for an account first.
    await page
      .locator("main")
      .getByRole("link", { name: "Start learning", exact: true })
      .click()
    await expect(page).toHaveURL(/\/signup\?/)
    // The invite link's code came along.
    await expect(page.getByLabel("Invite code")).toHaveValue(INVITE)
    // The name is public, so the browser must not offer a full legal name.
    await expect(page.getByLabel("Display name")).toHaveAttribute(
      "autocomplete",
      "nickname"
    )
    await page.getByLabel("Display name").fill("Ana")
    await page.getByLabel("Email address").fill("ana@example.com")
    await page.getByLabel("Password").fill("Correct-horse-battery!")
    await page.getByRole("checkbox", { name: /13 or older/ }).check()
    await page.getByRole("button", { name: "Create account" }).click()

    // Straight into the course's first words, not the dashboard.
    await expect(page).toHaveURL(/\/study\/spanish-core-1000\?mode=learn/)
    // New words are met first (#241). Then the answer box has focus, so reveal with the button.
    await meetWords(page)
    await page.getByRole("button", { name: "Reveal answer" }).click()
    const dock = page.getByRole("group", { name: "Did you know it?" })
    await expect(dock).toBeVisible()
    await page.keyboard.press("3")
    await expect.poll(() => sentReviews.length).toBe(1)

    // On their dashboard since sign-up (#198), and still there after a review.
    await page.getByRole("link", { name: /Exit/ }).click()
    await expect(page).toHaveURL(/\/dashboard$/)
    await expect(page.locator(hero)).toContainText("Spanish Core 1000")
  })

  test("from sign-in, picks a course at the welcome, signs up, and lands in it", async ({
    page,
    sentReviews,
  }) => {
    // Every account starts from a course (#198), even from the sign-in page.
    await page.goto(`/signin?invite=${INVITE}`, { waitUntil: "networkidle" })
    await page.getByRole("link", { name: "Create an account" }).click()
    await expect(page).toHaveURL(/\/courses\?welcome=true$/)
    await expect(page.locator("main h1")).toHaveText("Welcome to LingoBlack!")
    await expect(
      page.getByText("Your invite code is saved for step 2.")
    ).toBeVisible()

    await page.getByRole("link", { name: "Spanish Core 1000" }).click()
    await page
      .locator("main")
      .getByRole("link", { name: "Start learning", exact: true })
      .click()
    await expect(page.getByRole("complementary")).toContainText(
      "Spanish Core 1000"
    )
    await expect(page.getByLabel("Invite code")).toHaveValue(INVITE)
    await page.getByLabel("Display name").fill("Ana")
    await page.getByLabel("Email address").fill("ana@example.com")
    await page.getByLabel("Password").fill("Correct-horse-battery!")
    await page.getByRole("checkbox", { name: /13 or older/ }).check()
    await page.getByRole("button", { name: "Create account" }).click()

    await expect(page).toHaveURL(/\/study\/spanish-core-1000\?mode=learn/)
    // On the dashboard before a single answer.
    await page.getByRole("link", { name: /Exit/ }).click()
    await expect(page).toHaveURL(/\/dashboard$/)
    expect(sentReviews).toHaveLength(0)
    await expect(page.locator(hero)).toContainText("Spanish Core 1000")
  })

  test("signs up and leaves before any answer, and the course is on the dashboard", async ({
    page,
    sentReviews,
  }) => {
    await signUpFromCourse(page)
    await expect(page).toHaveURL(/\/study\/spanish-core-1000\?mode=learn/)

    // They close the tab and come back later: no review was ever saved.
    await page.goto("/dashboard", { waitUntil: "networkidle" })
    expect(sentReviews).toHaveLength(0)
    await expect(page.locator(hero)).toContainText("Spanish Core 1000")
  })

  test("still opens the course when adding it fails at sign-up", async ({
    page,
  }) => {
    // Registered after the stand-in's own route, so this one answers.
    await page.route("**/api/courses/*/enrollment", (route) =>
      route.fulfill({
        status: 500,
        json: { error: { code: "INTERNAL_ERROR" } },
      })
    )
    await signUpFromCourse(page)
    await expect(page).toHaveURL(/\/study\/spanish-core-1000\?mode=learn/)
    await expect(
      page.getByRole("button", { name: "Next", exact: true })
    ).toBeVisible()
  })
})
