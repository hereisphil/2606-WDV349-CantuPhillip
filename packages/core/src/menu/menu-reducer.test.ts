import { describe, expect, it } from "vitest"

import { menuReducer, startMenu, type MenuState } from "./menu-reducer"

const open: MenuState = { status: "open" }
const closing: MenuState = { status: "closing" }

describe("menuReducer", () => {
  it("starts closed", () => {
    expect(startMenu).toEqual({ status: "closed" })
  })

  it.each([
    ["closed", startMenu, { status: "open" }],
    ["open", open, { status: "closing" }],
    // Tapped again mid-fade: it comes back instead of waiting to leave.
    ["closing", closing, { status: "open" }],
  ])("TOGGLE from %s", (_, state, next) => {
    expect(menuReducer(state, { type: "TOGGLE" })).toEqual(next)
  })

  it("CLOSE from open starts the fade-out", () => {
    expect(menuReducer(open, { type: "CLOSE" })).toEqual({ status: "closing" })
  })

  it.each([
    ["closed", startMenu],
    ["closing", closing],
  ])("CLOSE from %s changes nothing", (_, state) => {
    expect(menuReducer(state, { type: "CLOSE" })).toBe(state)
  })

  it("FADED_OUT from closing takes the menu off the page", () => {
    expect(menuReducer(closing, { type: "FADED_OUT" })).toEqual({
      status: "closed",
    })
  })

  it.each([
    ["closed", startMenu],
    ["open", open],
  ])("FADED_OUT from %s changes nothing", (_, state) => {
    expect(menuReducer(state, { type: "FADED_OUT" })).toBe(state)
  })
})
