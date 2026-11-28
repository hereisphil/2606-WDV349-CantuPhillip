import { expect, test } from "./api"

const INVITE = "7K3QM9XW2HJ5RTV8BNCF4PZ6YD"

/** #198: `/courses?welcome=true` greets a visitor on their way to an account. */

test.describe("a visitor", () => {
  test.use({ api: { signedOut: true } })

  test("is welcomed, with the three steps and a note about invites", async ({
    page,
  }) => {
    await page.goto("/courses?welcome=true", { waitUntil: "networkidle" })

    await expect(page.locator("main h1")).toHaveText("Welcome to LingoBlack!")
    const steps = page.getByRole("list", { name: "How to start" })
    await expect(steps.getByRole("listitem")).toHaveText([
      "1Pick a course below",
      "2Make your account",
      "3Learn your first words",
    ])
    await expect(steps.locator("[aria-current=step]")).toContainText(
      "Pick a course below"
    )
    await expect(
      page.getByText("LingoBlack is invite-only for now.")
    ).toBeVisible()
    // The courses are still all there, under the welcome.
    await expect(
      page.getByRole("link", { name: "Spanish Core 1000" })
    ).toBeVisible()
  })

  test("from an invite link, hears that the code is saved", async ({
    page,
  }) => {
    await page.goto(`/?invite=${INVITE}`, { waitUntil: "networkidle" })
    await page.goto("/courses?welcome=true", { waitUntil: "networkidle" })

    await expect(
      page.getByText("Your invite code is saved for step 2.")
    ).toBeVisible()
  })

  test("keeps the welcome while filtering by language", async ({ page }) => {
    await page.goto("/courses?welcome=true&language=ja", {
      waitUntil: "networkidle",
    })
    await expect(page.locator("main h1")).toHaveText("Welcome to LingoBlack!")

    // A language no course teaches is dropped, and the welcome stays.
    await page.goto("/courses?welcome=true&language=xx", {
      waitUntil: "networkidle",
    })
    await expect(page).toHaveURL(/\/courses\?welcome=true$/)
    await expect(page.locator("main h1")).toHaveText("Welcome to LingoBlack!")
  })

  test("without the param, sees the normal catalog", async ({ page }) => {
    await page.goto("/courses", { waitUntil: "networkidle" })
    await expect(page.locator("main h1")).toHaveText("Courses")
  })
})

test.describe("a signed-in learner", () => {
  test("already has an account, so sees the normal catalog", async ({
    page,
  }) => {
    await page.goto("/courses?welcome=true", { waitUntil: "networkidle" })
    await expect(page.locator("main h1")).toHaveText("Courses")
  })
})
