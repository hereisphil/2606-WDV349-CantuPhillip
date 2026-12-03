import type { Locator, Page } from "@playwright/test"
import { expect, test } from "./api"
import { keepPracticeOrder, meetWords } from "./study"

/** A learn session meets each new word before it tests it (#241). */
const study = "/study/spanish-core-1000?mode=learn"

/** The card, named by where the learner is: "New word 2 of 5", "Practice". */
function card(page: Page, label: string): Locator {
  return page.getByRole("region", { name: label })
}

function mnemonic(page: Page): Locator {
  return page.getByRole("region", { name: "Community mnemonic" })
}

test.describe("meeting new words", () => {
  test.skip(({ isMobile }) => isMobile, "Runs once, in the desktop project.")

  test("the story showing when the learner moves on is shown first on later reveals", async ({
    page,
  }) => {
    await keepPracticeOrder(page)
    await page.goto(study, { waitUntil: "networkidle" })
    await expect(mnemonic(page)).toContainText("lucia_m")
    await page.getByRole("button", { name: "Next mnemonic" }).click()
    await expect(mnemonic(page)).toContainText("kenji.k")

    await meetWords(page)
    await page.getByRole("button", { name: "Reveal answer" }).click()
    await expect(mnemonic(page)).toContainText("kenji.k")

    // And in the next session, too.
    await page.reload({ waitUntil: "networkidle" })
    await expect(card(page, "New word 1 of 5")).toContainText("gato")
    await expect(mnemonic(page)).toContainText("kenji.k")
  })
})
