import { describe, expect, it } from "vitest"

import { webEnvSchema } from "./web"

const valid = {
  MODE: "production" as const,
  DEV: false,
  PROD: true,
}

describe("webEnvSchema", () => {
  it("accepts the Vite booleans with no analytics key", () => {
    expect(webEnvSchema.safeParse(valid).success).toBe(true)
  })

  it("accepts an optional PostHog project key", () => {
    expect(
      webEnvSchema.safeParse({ ...valid, VITE_POSTHOG_KEY: "phc_test" }).success
    ).toBe(true)
  })

  it("refuses an empty PostHog project key", () => {
    expect(
      webEnvSchema.safeParse({ ...valid, VITE_POSTHOG_KEY: "" }).success
    ).toBe(false)
  })
})
