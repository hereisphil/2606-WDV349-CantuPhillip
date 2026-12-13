import { describe, expect, it } from "vitest"

import {
  startWordDemo,
  wordDemoReducer,
  type WordDemoEvent,
  type WordDemoState,
} from "./word-demo-reducer"

const flippedAt = new Date("2026-12-11T15:00:00Z")
const later = new Date("2026-12-11T15:05:00Z")
const flipped: WordDemoState = { status: "flipped", flippedAt }
const picked: WordDemoState = { status: "picked", flippedAt, outcome: "got_it" }

describe("wordDemoReducer", () => {
  it("starts by meeting the word", () => {
    expect(startWordDemo).toEqual({ status: "meet" })
  })

  it("FLIP from meet turns the card over and keeps when", () => {
    expect(
      wordDemoReducer(startWordDemo, { type: "FLIP", now: flippedAt })
    ).toEqual(flipped)
  })

  it("PICK from flipped keeps the flip's time, so the due times stay put", () => {
    expect(wordDemoReducer(flipped, { type: "PICK", outcome: "easy" })).toEqual(
      {
        status: "picked",
        flippedAt,
        outcome: "easy",
      }
    )
  })

  it.each([
    ["flipped", flipped],
    ["picked", picked],
  ])("RESTART from %s meets the word again", (_, state) => {
    expect(wordDemoReducer(state, { type: "RESTART" })).toEqual(startWordDemo)
  })

  const ignored: readonly [string, WordDemoState, WordDemoEvent][] = [
    ["FLIP from flipped", flipped, { type: "FLIP", now: later }],
    ["FLIP from picked", picked, { type: "FLIP", now: later }],
    ["PICK from meet", startWordDemo, { type: "PICK", outcome: "missed" }],
    ["PICK from picked", picked, { type: "PICK", outcome: "missed" }],
    ["RESTART from meet", startWordDemo, { type: "RESTART" }],
  ]
  it.each(ignored)("%s changes nothing", (_, state, event) => {
    expect(wordDemoReducer(state, event)).toBe(state)
  })
})
