import { describe, expect, it } from "vitest"

import {
  MAX_FEEDBACK_PAGE_LENGTH,
  submitFeedbackRequestSchema,
} from "./feedback"

describe("submitFeedbackRequestSchema", () => {
  it("fills in no mood, course or word when they are left out", () => {
    expect(
      submitFeedbackRequestSchema.parse({ message: "Hi", page: "/dashboard" })
    ).toEqual({
      message: "Hi",
      mood: null,
      page: "/dashboard",
      courseId: null,
      cardId: null,
    })
  })

  it("cuts a very long page path instead of refusing the note", () => {
    const page = `/${"a".repeat(MAX_FEEDBACK_PAGE_LENGTH * 2)}`

    const parsed = submitFeedbackRequestSchema.parse({ message: "Hi", page })

    expect(parsed.page).toHaveLength(MAX_FEEDBACK_PAGE_LENGTH)
  })

  it("drops fields it does not know, such as who sent it", () => {
    const parsed = submitFeedbackRequestSchema.parse({
      message: "Hi",
      page: "/",
      userId: "someone-else",
    })

    expect(parsed).not.toHaveProperty("userId")
  })
})
