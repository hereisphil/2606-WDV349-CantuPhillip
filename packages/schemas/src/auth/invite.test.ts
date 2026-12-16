import { describe, expect, it } from "vitest"

import {
  INVITE_CODE_LENGTH,
  inviteCodeSchema,
  isInviteCodeShape,
  normalizeInviteCode,
} from "./invite"

const code = "7K3QM9XW2HJ5RTV8BNCF4PZ6YD"

describe("normalizeInviteCode", () => {
  it("drops spaces and dashes and uses capitals", () => {
    expect(normalizeInviteCode(" 7k3qm-9xw2h j5rtv-8bncf-4pz6yd\n")).toBe(code)
  })

  it("reads a typed O as 0, and I or L as 1", () => {
    expect(normalizeInviteCode("O0oIiLl1")).toBe("00011111")
  })
})

describe("isInviteCodeShape", () => {
  it("accepts a code as printed, and as typed by hand", () => {
    expect(code).toHaveLength(INVITE_CODE_LENGTH)
    expect(isInviteCodeShape(code)).toBe(true)
    expect(isInviteCodeShape(code.toLowerCase())).toBe(true)
    expect(isInviteCodeShape(`${code.slice(1)}o`)).toBe(true)
  })

  it.each([
    ["a blank code", ""],
    ["one letter short", code.slice(1)],
    ["one letter long", `${code}A`],
    ["a letter Crockford's base32 leaves out", `${code.slice(1)}U`],
    ["a symbol", `${code.slice(1)}!`],
  ])("refuses %s", (_label, value) => {
    expect(isInviteCodeShape(value)).toBe(false)
  })
})

describe("inviteCodeSchema", () => {
  it("says what to enter when the code has the wrong shape", () => {
    expect(inviteCodeSchema.safeParse("nope").error?.issues[0]?.message).toBe(
      "Enter the invite code from your invitation."
    )
  })
})
