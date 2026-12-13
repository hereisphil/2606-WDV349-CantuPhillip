import { expect, test } from "./api"

// The account pages' column sits centered beside the sidebar, its heading over its cards (#316).
for (const path of ["/profile", "/settings"]) {
  test(`${path} is centered at 1920 wide, its heading over its cards`, async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "A phone's column fills the screen.")
    await page.setViewportSize({ width: 1920, height: 900 })
    await page.goto(path, { waitUntil: "networkidle" })

    const main = await page.locator("main").boundingBox()
    const heading = await page.getByRole("heading", { level: 1 }).boundingBox()
    const card = await page.locator("main section").first().boundingBox()
    if (main === null || heading === null || card === null) {
      throw new Error("The page didn't render its column")
    }
    const before = card.x - main.x
    const after = main.x + main.width - (card.x + card.width)

    expect(Math.abs(before - after)).toBeLessThanOrEqual(1)
    expect(before).toBeGreaterThan(200)
    expect(heading.x).toBe(card.x)
  })
}
