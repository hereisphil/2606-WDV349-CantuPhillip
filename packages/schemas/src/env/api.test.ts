import { describe, expect, it } from "vitest"

import { apiEnvSchema } from "./api"

const valid = {
  BETTER_AUTH_SECRET: "0123456789abcdef0123456789abcdef",
  BETTER_AUTH_URL: "https://lingoblack.example",
}

describe("apiEnvSchema", () => {
  it("accepts a long secret and an https origin", () => {
    expect(apiEnvSchema.safeParse(valid).success).toBe(true)
  })

  it.each(["http://localhost:5173", "http://127.0.0.1:4173"])(
    "accepts %s, a developer's own machine",
    (BETTER_AUTH_URL) => {
      expect(
        apiEnvSchema.safeParse({ ...valid, BETTER_AUTH_URL }).success
      ).toBe(true)
    }
  )

  it.each([
    ["a missing secret", { BETTER_AUTH_SECRET: undefined }],
    ["a short secret", { BETTER_AUTH_SECRET: "too-short" }],
    [
      "the .dev.vars.example placeholder",
      { BETTER_AUTH_SECRET: "replace-me-with-openssl-rand-base64-32" },
    ],
    ["a missing origin", { BETTER_AUTH_URL: undefined }],
    [
      "plain http on a real host",
      { BETTER_AUTH_URL: "http://lingoblack.example" },
    ],
    ["something that is not a URL", { BETTER_AUTH_URL: "lingoblack.example" }],
    ["account emails that are neither on nor off", { ACCOUNT_EMAILS: "yes" }],
  ])("refuses %s", (_label, change) => {
    expect(apiEnvSchema.safeParse({ ...valid, ...change }).success).toBe(false)
  })

  // Google sign-in (#107): both keys, or neither, never half of it.
  it("accepts Google's client ID and secret together, or neither", () => {
    const google = {
      GOOGLE_CLIENT_ID: "1234-abc.apps.googleusercontent.com",
      GOOGLE_CLIENT_SECRET: "GOCSPX-0123456789abcdef",
    }
    expect(apiEnvSchema.safeParse({ ...valid, ...google }).success).toBe(true)
    expect(
      apiEnvSchema.safeParse({
        ...valid,
        ...google,
        GOOGLE_CLIENT_SECRET: undefined,
      }).success
    ).toBe(false)
    expect(
      apiEnvSchema.safeParse({
        ...valid,
        ...google,
        GOOGLE_CLIENT_ID: undefined,
      }).success
    ).toBe(false)
    expect(
      apiEnvSchema.safeParse({
        ...valid,
        ...google,
        GOOGLE_CLIENT_ID: "not-a-google-client-id",
      }).success
    ).toBe(false)
  })

  // Workers Free mails only the owner's verified addresses (#175).
  it("keeps account emails off unless an environment turns them on", () => {
    expect(apiEnvSchema.parse(valid).ACCOUNT_EMAILS).toBe("off")
    expect(
      apiEnvSchema.parse({ ...valid, ACCOUNT_EMAILS: "on" }).ACCOUNT_EMAILS
    ).toBe("on")
  })
})
