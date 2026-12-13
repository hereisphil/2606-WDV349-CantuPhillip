import { describe, expect, it } from "vitest"

import { emailRequestSchema, resetPasswordSchema } from "./account-email"

describe("emailRequestSchema", () => {
  it("takes one email address", () => {
    expect(
      emailRequestSchema.safeParse({ email: "ana@example.com" }).success
    ).toBe(true)
  })

  it.each(["", "not-an-email", `${"a".repeat(250)}@example.com`])(
    "refuses %j",
    (email) => {
      expect(emailRequestSchema.safeParse({ email }).success).toBe(false)
    }
  )
})

describe("resetPasswordSchema", () => {
  it("keeps the sign-up rules for the new password", () => {
    expect(
      resetPasswordSchema.safeParse({ newPassword: "Correct-horse-battery" })
        .success
    ).toBe(true)
    expect(
      resetPasswordSchema.safeParse({ newPassword: "alllowercase-123" }).success
    ).toBe(false)
    expect(
      resetPasswordSchema.safeParse({ newPassword: "Sh0rt!" }).success
    ).toBe(false)
  })
})
