import { expect, test } from "./api"
import { keepPracticeOrder } from "./study"

// The Evaluator checks an answer with its language's rules (#135): English drops apostrophes.
test("an English answer typed without its apostrophe is correct", async ({
  page,
}) => {
  await keepPracticeOrder(page)
  await page.goto("/study/spanish-core-1000?mode=learn&preview=last-card", {
    waitUntil: "networkidle",
  })
  await expect(page.getByRole("region", { name: "Practice" })).toContainText(
    "¿Qué tal?"
  )
  // The card accepts "how's it going".
  await page.getByRole("textbox", { name: "Your answer" }).fill("hows it going")
  await page.getByRole("button", { name: "Submit" }).click()
  await expect(page.getByText("Correct!", { exact: true })).toBeVisible()
})
