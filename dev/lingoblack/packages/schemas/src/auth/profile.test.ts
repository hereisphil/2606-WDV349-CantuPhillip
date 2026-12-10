import { describe, expect, it } from "vitest"

import { changePasswordSchema, renameSchema } from "./profile"

describe("renameSchema", () => {
  it("takes a name, tidied as sign-up tidies it", () => {
    expect(renameSchema.parse({ name: "  Lucía\u200B " })).toEqual({
      name: "Lucía",
    })
  })

  it.each([
    ["blank", " \u200B "],
    ["over 64 characters", "M".repeat(65)],
    ["LingoBlack's", "Lingo Black"],
  ])("refuses a name sign-up refuses: %s", (_, name) => {
    expect(renameSchema.safeParse({ name }).success).toBe(false)
  })
})

describe("changePasswordSchema", () => {
  it("takes the current password and a new one that follows the rules", () => {
    const fields = { currentPassword: "old", newPassword: "Another-horse" }

    expect(changePasswordSchema.parse(fields)).toEqual(fields)
  })

  it("needs the current password", () => {
    const result = changePasswordSchema.safeParse({
      currentPassword: "",
      newPassword: "Another-horse",
    })

    expect(result.error?.issues.map((issue) => issue.path)).toEqual([
      ["currentPassword"],
    ])
  })

  it("keeps the sign-up rules for the new one", () => {
    const result = changePasswordSchema.safeParse({
      currentPassword: "Correct-horse-battery",
      newPassword: "correct-horse",
    })

    expect(result.error?.issues.map((issue) => issue.message)).toEqual([
      "Add a capital letter.",
    ])
  })
})
