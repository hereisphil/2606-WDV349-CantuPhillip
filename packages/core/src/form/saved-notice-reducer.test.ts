import { describe, expect, it } from "vitest"

import {
  savedNoticeReducer,
  startSavedNotice,
  type SavedNoticeState,
} from "./saved-notice-reducer"

const saved: SavedNoticeState = { status: "saved", form: 1 }

describe("savedNoticeReducer", () => {
  it("starts editing the first copy of the form", () => {
    expect(startSavedNotice).toEqual({ status: "editing", form: 0 })
  })

  it.each([
    ["editing", startSavedNotice, { status: "saved", form: 1 }],
    ["saved", saved, { status: "saved", form: 2 }],
  ])("SAVED from %s starts a fresh form and says so", (_, state, next) => {
    expect(savedNoticeReducer(state, { type: "SAVED" })).toEqual(next)
  })

  it("EDITED after a save hides the notice and keeps the same form", () => {
    expect(savedNoticeReducer(saved, { type: "EDITED" })).toEqual({
      status: "editing",
      form: 1,
    })
  })

  it("EDITED while editing changes nothing", () => {
    expect(savedNoticeReducer(startSavedNotice, { type: "EDITED" })).toBe(
      startSavedNotice
    )
  })
})
