import AxeBuilder from "@axe-core/playwright"
import type { Page } from "@playwright/test"
import { expect, test } from "./api"

type Theme = "light" | "dark"

const themes: Theme[] = ["light", "dark"]

async function openSettings(page: Page, theme: Theme): Promise<void> {
  await page.addInitScript((nextTheme) => {
    window.localStorage.setItem("theme", nextTheme)
  }, theme)
  await page.goto("/settings", { waitUntil: "load" })
  await expect(
    page.getByRole("heading", { level: 1, name: "Learning Settings" })
  ).toBeVisible()
}

async function expectNoViolations(page: Page): Promise<void> {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()

  expect(
    results.violations,
    results.violations
      .map(
        (violation) =>
          `${violation.id} (${violation.impact}): ${violation.help}\n` +
          violation.nodes
            .map((node) => `  - ${node.target.join(" ")}`)
            .join("\n")
      )
      .join("\n")
  ).toEqual([])
}

/** Every card changed, every switch flipped, and each card saying Saved. */
async function changeAll(page: Page): Promise<void> {
  await page
    .getByRole("group", { name: "New words a day" })
    .getByText("20", { exact: true })
    .click()
  for (const name of ["Play words automatically", "Classroom mode"]) {
    await page.getByRole("switch", { name }).focus()
    await page.keyboard.press("Space")
  }
  await page
    .getByRole("group", { name: "How you grade words" })
    .getByText("Detailed", { exact: true })
    .click()
  await page
    .getByRole("switch", { name: "Use classic flashcard button names" })
    .focus()
  await page.keyboard.press("Space")
  await page
    .getByRole("group", { name: "Review goal" })
    .getByText("Exam prep", { exact: true })
    .click()
  await page
    .getByRole("region", { name: "Strict spelling" })
    .getByRole("switch", { name: "Spanish" })
    .click()
  await expect(page.getByRole("status")).toHaveText(Array(6).fill("Saved"))
}

test.describe("settings axe (WCAG 2.2 AA)", () => {
  for (const theme of themes) {
    test(`${theme} /settings`, async ({ page }) => {
      await openSettings(page, theme)
      await expectNoViolations(page)
    })

    test(`${theme} /settings after changing every setting`, async ({
      page,
    }) => {
      await openSettings(page, theme)
      await changeAll(page)
      await expectNoViolations(page)
    })
  }

  test.describe("refused by the server", () => {
    test.use({ api: { settingsFail: true } })

    for (const theme of themes) {
      test(`${theme} /settings with a failed save`, async ({ page }) => {
        await openSettings(page, theme)
        await page
          .getByRole("group", { name: "New words a day" })
          .getByText("5", { exact: true })
          .click()
        await expect(page.getByRole("alert")).toBeVisible()
        await expectNoViolations(page)
      })
    }
  })
})

async function openCourseSettings(page: Page, theme: Theme): Promise<void> {
  await page.addInitScript((nextTheme) => {
    window.localStorage.setItem("theme", nextTheme)
  }, theme)
  await page.goto("/settings/spanish-core-1000", { waitUntil: "load" })
  await expect(
    page.getByRole("heading", { level: 1, name: "Course settings" })
  ).toBeVisible()
}

test.describe("course settings axe (WCAG 2.2 AA, #315)", () => {
  for (const theme of themes) {
    test(`${theme} /settings/spanish-core-1000`, async ({ page }) => {
      await openCourseSettings(page, theme)
      await expectNoViolations(page)
    })

    test(`${theme} /settings/spanish-core-1000 with every setting its own`, async ({
      page,
    }) => {
      await openCourseSettings(page, theme)
      await page
        .getByRole("group", { name: "New words a day" })
        .getByText("20", { exact: true })
        .click()
      await page
        .getByRole("switch", { name: "Play words automatically" })
        .focus()
      await page.keyboard.press("Space")
      await page
        .getByRole("group", { name: "Review goal" })
        .getByText("Exam prep", { exact: true })
        .click()
      await expect(page.getByRole("status")).toHaveText(Array(3).fill("Saved"))
      await expect(
        page.getByRole("button", { name: /^Use Learning Settings/ })
      ).toHaveCount(3)
      await expectNoViolations(page)
    })
  }

  test.describe("refused by the server", () => {
    test.use({ api: { courseSettingsFail: true } })

    for (const theme of themes) {
      test(`${theme} /settings/spanish-core-1000 with a failed save`, async ({
        page,
      }) => {
        await openCourseSettings(page, theme)
        await page
          .getByRole("group", { name: "New words a day" })
          .getByText("5", { exact: true })
          .click()
        await expect(page.getByRole("alert")).toBeVisible()
        await expectNoViolations(page)
      })
    }
  })
})
