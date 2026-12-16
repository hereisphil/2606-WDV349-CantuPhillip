import { describe, expect, it } from "vitest"
import {
  answerFieldReducer,
  startAnswerField,
  type AnswerFieldEvent,
  type AnswerFieldState,
} from "./answer-field-reducer"

/** Runs events from an empty field. */
function run(
  events: readonly AnswerFieldEvent[],
  start: AnswerFieldState = startAnswerField()
): AnswerFieldState {
  return events.reduce(answerFieldReducer, start)
}

/** The selection at the end of a value: a caret after everything typed. */
function atEnd(value: string): { start: number; end: number } {
  return { start: value.length, end: value.length }
}

const typed = (value: string): AnswerFieldEvent => ({
  type: "CHANGE",
  value,
  caret: value.length,
})

describe("answerFieldReducer", () => {
  it("starts empty, with the full keyboard hidden unless asked", () => {
    expect(startAnswerField()).toEqual({
      value: "",
      caret: 0,
      keyboard: "hidden",
      held: { status: "none" },
    })
    expect(startAnswerField("lower").keyboard).toBe("lower")
  })

  describe("CHANGE", () => {
    it("follows what the learner types in the field", () => {
      expect(run([typed("hola")])).toMatchObject({ value: "hola", caret: 4 })
    })
  })

  describe("INSERT", () => {
    it("puts a key's character at the caret, replacing a selection", () => {
      const state = run([
        typed("cancion"),
        { type: "INSERT", text: "ó", compose: false, start: 5, end: 6 },
      ])
      expect(state).toMatchObject({ value: "canción", caret: 6 })
    })

    it("inserts in the middle and moves the caret past it", () => {
      const state = run([
        typed("ano"),
        { type: "INSERT", text: "ñ", compose: false, start: 1, end: 1 },
      ])
      expect(state).toMatchObject({ value: "añno", caret: 2 })
    })

    it("joins Korean jamo into syllables while composing", () => {
      const keys = ["ㅎ", "ㅏ", "ㄴ", "ㄱ", "ㅜ", "ㄱ"]
      const state = keys.reduce(
        (field, key) =>
          answerFieldReducer(field, {
            type: "INSERT",
            text: key,
            compose: true,
            ...atEnd(field.value),
          }),
        startAnswerField("lower")
      )
      expect(state).toMatchObject({ value: "한국", caret: 2 })
    })

    it("lets go of Shift after one key, as a phone does", () => {
      const state = run(
        [
          { type: "SHIFT" },
          { type: "INSERT", text: "Д", compose: false, start: 0, end: 0 },
        ],
        startAnswerField("lower")
      )
      expect(state.keyboard).toBe("lower")
    })

    it("closes a held key's variants", () => {
      const state = run([
        typed("e"),
        { type: "HOLD", key: "e", variants: ["é"] },
        { type: "INSERT", text: "ñ", compose: false, ...atEnd("e") },
      ])
      expect(state.held).toEqual({ status: "none" })
    })
  })

  describe("BACKSPACE", () => {
    it("deletes the character before the caret, a whole code point", () => {
      const state = run([
        typed("a😀"),
        { type: "BACKSPACE", compose: false, ...atEnd("a😀") },
      ])
      expect(state).toMatchObject({ value: "a", caret: 1 })
    })

    it("deletes a selection whole", () => {
      const state = run([
        typed("gatos"),
        { type: "BACKSPACE", compose: false, start: 1, end: 4 },
      ])
      expect(state).toMatchObject({ value: "gs", caret: 1 })
    })

    it("takes back one jamo at a time while composing", () => {
      const state = run([
        typed("한"),
        { type: "BACKSPACE", compose: true, ...atEnd("한") },
      ])
      expect(state).toMatchObject({ value: "하", caret: 1 })
    })

    it("does nothing at the start", () => {
      const state = run([
        typed("a"),
        { type: "BACKSPACE", compose: false, start: 0, end: 0 },
      ])
      expect(state).toMatchObject({ value: "a", caret: 0 })
    })
  })

  describe("HOLD, CHOOSE and RELEASE", () => {
    const holding = run([
      typed("cafe"),
      { type: "HOLD", key: "e", variants: ["é", "è"] },
    ])

    it("shows a held key's variants", () => {
      expect(holding.held).toEqual({
        status: "holding",
        key: "e",
        variants: ["é", "è"],
      })
    })

    it("ignores a key with no variants, and repeats of the same key", () => {
      expect(
        answerFieldReducer(holding, { type: "HOLD", key: "k", variants: [] })
      ).toBe(holding)
      expect(
        answerFieldReducer(holding, {
          type: "HOLD",
          key: "e",
          variants: ["é", "è"],
        })
      ).toBe(holding)
    })

    it("replaces the held key with the variant picked", () => {
      const state = answerFieldReducer(holding, {
        type: "CHOOSE",
        variant: "é",
        ...atEnd("cafe"),
      })
      expect(state).toMatchObject({
        value: "café",
        caret: 4,
        held: { status: "none" },
      })
    })

    it("inserts the variant if the held key is no longer before the caret", () => {
      const state = answerFieldReducer(holding, {
        type: "CHOOSE",
        variant: "é",
        start: 0,
        end: 0,
      })
      expect(state).toMatchObject({ value: "écafe", caret: 1 })
    })

    it("chooses nothing when no key is held", () => {
      const state = run([typed("cafe")])
      expect(
        answerFieldReducer(state, {
          type: "CHOOSE",
          variant: "é",
          ...atEnd("cafe"),
        })
      ).toBe(state)
    })

    it("closes the variants on release, keeping what was typed", () => {
      const state = answerFieldReducer(holding, { type: "RELEASE" })
      expect(state).toMatchObject({
        value: "cafe",
        held: { status: "none" },
      })
      expect(answerFieldReducer(state, { type: "RELEASE" })).toBe(state)
    })
  })

  describe("TOGGLE_KEYBOARD and SHIFT", () => {
    it("shows and hides the full keyboard, which opens with small letters", () => {
      const shown = run([{ type: "TOGGLE_KEYBOARD" }])
      expect(shown.keyboard).toBe("lower")
      const shifted = answerFieldReducer(shown, { type: "SHIFT" })
      expect(shifted.keyboard).toBe("upper")
      expect(answerFieldReducer(shifted, { type: "SHIFT" }).keyboard).toBe(
        "lower"
      )
      expect(
        answerFieldReducer(shifted, { type: "TOGGLE_KEYBOARD" }).keyboard
      ).toBe("hidden")
    })

    it("ignores Shift while the keyboard is hidden", () => {
      const hidden = startAnswerField()
      expect(answerFieldReducer(hidden, { type: "SHIFT" })).toBe(hidden)
    })
  })
})
