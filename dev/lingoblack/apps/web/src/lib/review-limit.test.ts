import { describe, expect, it } from "vitest"

import {
  REVIEWS_LEFT_SHOWN_FROM,
  opensAgainMessage,
  opensOn,
  reviewLimit,
} from "./review-limit"

const now = new Date(2026, 11, 9, 15, 0)
const later = new Date(2026, 11, 9, 21, 30)
const tomorrow = new Date(2026, 11, 10, 9, 5)

describe("reviewLimit", () => {
  it("says nothing while plenty is left", () => {
    expect(reviewLimit({ remaining: 1_000, resetsAt: null }, now)).toEqual({
      status: "open",
    })
    const budget = {
      remaining: REVIEWS_LEFT_SHOWN_FROM + 1,
      resetsAt: later.toISOString(),
    }
    expect(reviewLimit(budget, now)).toEqual({ status: "open" })
  })

  it("counts what is left once a learner is close", () => {
    const budget = {
      remaining: REVIEWS_LEFT_SHOWN_FROM,
      resetsAt: later.toISOString(),
    }
    expect(reviewLimit(budget, now)).toEqual({
      status: "close",
      remaining: REVIEWS_LEFT_SHOWN_FROM,
    })
  })

  it("is reached at zero, until the reset", () => {
    const budget = { remaining: 0, resetsAt: later.toISOString() }
    expect(reviewLimit(budget, now)).toEqual({
      status: "reached",
      opensAt: later,
    })
    expect(reviewLimit(budget, later)).toEqual({ status: "open" })
  })
})

describe("opensOn", () => {
  it("is today or tomorrow where the learner is", () => {
    expect(opensOn(later, now)).toBe("today")
    expect(opensOn(tomorrow, now)).toBe("tomorrow")
  })
})

describe("opensAgainMessage", () => {
  const formatters = {
    clock: (moment: Date) => `${String(moment.getHours())}h`,
    format: (template: string, values?: Record<string, string | number>) =>
      template.replace("{time}", String(values?.time ?? "")),
  }

  it("names the day and the time", () => {
    expect(opensAgainMessage(later, now, formatters)).toBe(
      "Studying opens again today at 21h."
    )
    expect(opensAgainMessage(tomorrow, now, formatters)).toBe(
      "Studying opens again tomorrow at 9h."
    )
  })

  it("still answers without a time", () => {
    expect(opensAgainMessage(null, now, formatters)).toBe(
      "Studying opens again within a day."
    )
  })
})
