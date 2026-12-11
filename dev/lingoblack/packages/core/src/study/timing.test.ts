import { describe, expect, it } from "vitest"
import { evaluateAnswer } from "../answer/evaluate"
import { applyOutcome } from "../srs/outcome"
import { createProgress } from "../srs/progress"
import {
  MAX_INFORMATIVE_MS,
  capElapsedMs,
  defaultOutcome,
  suggestFlipOutcome,
  suggestOutcome,
} from "./timing"

const start = new Date("2026-11-10T15:00:00.000Z")
const newCard = createProgress("card_1", start)
const seenCard = applyOutcome(newCard, "got_it", start).progress

// "gato" is 4 characters: quick up to 2000 + 4 × 300 = 3200 ms, slow from 6400 ms.
const exact = evaluateAnswer("gato", "gato")
const near = evaluateAnswer("gato", "gaot")

describe("capElapsedMs", () => {
  it("keeps a normal response time", () => {
    expect(capElapsedMs(0)).toBe(0)
    expect(capElapsedMs(4_250)).toBe(4_250)
  })

  it("caps a long gap so a break can't skew anything", () => {
    expect(capElapsedMs(MAX_INFORMATIVE_MS + 1)).toBe(MAX_INFORMATIVE_MS)
    expect(capElapsedMs(10 * 60 * 1000)).toBe(MAX_INFORMATIVE_MS)
  })

  it("rounds to whole milliseconds, as browser timers measure fractions", () => {
    expect(capElapsedMs(1_234.5)).toBe(1_235)
    expect(capElapsedMs(12_215.400_000_005_96)).toBe(12_215)
    expect(Number.isInteger(capElapsedMs(0.4))).toBe(true)
  })

  it("drops a broken measurement", () => {
    expect(capElapsedMs(-1)).toBeNull()
    expect(capElapsedMs(Number.NaN)).toBeNull()
    expect(capElapsedMs(Number.POSITIVE_INFINITY)).toBeNull()
  })
})

describe("suggestOutcome", () => {
  it("suggests easy for a quick exact answer on a card seen before", () => {
    expect(
      suggestOutcome({
        evaluation: exact,
        elapsedMs: 3_200,
        progress: seenCard,
      })
    ).toBe("easy")
  })

  it("never suggests easy on a card's first review", () => {
    expect(
      suggestOutcome({ evaluation: exact, elapsedMs: 1_000, progress: newCard })
    ).toBeNull()
  })

  it("gives no nudge for a slower exact answer, since got it is already the default", () => {
    expect(
      suggestOutcome({
        evaluation: exact,
        elapsedMs: 3_201,
        progress: seenCard,
      })
    ).toBeNull()
  })

  it("reads a quick near answer as a typo and a slow one as a struggle", () => {
    const at = (elapsedMs: number): ReturnType<typeof suggestOutcome> =>
      suggestOutcome({ evaluation: near, elapsedMs, progress: seenCard })

    expect(at(3_200)).toBe("got_it")
    expect(at(5_000)).toBeNull() // in between: no guess
    expect(at(6_400)).toBe("tough")
  })

  it("allows more time for a longer answer", () => {
    const long = evaluateAnswer("la biblioteca", "la biblioteca")
    // 13 characters: quick up to 2000 + 13 × 300 = 5900 ms.
    expect(
      suggestOutcome({ evaluation: long, elapsedMs: 5_900, progress: seenCard })
    ).toBe("easy")
  })

  it("gives no nudge when the time can't be trusted", () => {
    for (const elapsedMs of [null, MAX_INFORMATIVE_MS]) {
      expect(
        suggestOutcome({ evaluation: near, elapsedMs, progress: seenCard })
      ).toBeNull()
    }
  })

  it("gives no nudge for a wrong or reveal-only answer", () => {
    for (const evaluation of [evaluateAnswer("perro", "gato"), null]) {
      expect(
        suggestOutcome({ evaluation, elapsedMs: 500, progress: seenCard })
      ).toBeNull()
    }
  })
})

describe("suggestFlipOutcome", () => {
  const at = (
    elapsedMs: number | null
  ): ReturnType<typeof suggestFlipOutcome> =>
    suggestFlipOutcome({ answer: "gato", elapsedMs })

  it("leaves the dock's default on a quick or ordinary flip", () => {
    expect(at(1_000)).toBeNull()
    expect(at(6_399)).toBeNull()
  })

  it("moves the default to tough on a slow flip, and to missed on a very slow one", () => {
    expect(at(6_400)).toBe("tough")
    expect(at(12_799)).toBe("tough")
    expect(at(12_800)).toBe("missed")
  })

  it("allows more time for a longer answer", () => {
    // 13 characters: slow from 2 × 5900 = 11800 ms.
    expect(
      suggestFlipOutcome({ answer: "la biblioteca", elapsedMs: 11_799 })
    ).toBeNull()
    expect(
      suggestFlipOutcome({ answer: "la biblioteca", elapsedMs: 11_800 })
    ).toBe("tough")
  })

  it("gives no nudge when the time can't be trusted", () => {
    expect(at(null)).toBeNull()
    expect(at(MAX_INFORMATIVE_MS)).toBeNull()
  })
})

describe("defaultOutcome", () => {
  const wrong = evaluateAnswer("gato", "perro")
  const typed = (evaluation: typeof exact | null) =>
    ({ kind: "typed", evaluation }) as const

  it("is got it for a right answer, never easy by default", () => {
    expect(defaultOutcome(typed(exact), null, seenCard)).toBe("got_it")
    expect(defaultOutcome(typed(exact), 10_000, seenCard)).toBe("got_it")
  })

  it("is missed for a wrong answer or a reveal, so the word comes back", () => {
    expect(defaultOutcome(typed(wrong), 1_000, seenCard)).toBe("missed")
    expect(defaultOutcome(typed(null), 1_000, seenCard)).toBe("missed")
  })

  it("leaves a near miss to the learner, unless timing says which", () => {
    expect(defaultOutcome(typed(near), null, seenCard)).toBeNull()
    expect(defaultOutcome(typed(near), 4_000, seenCard)).toBeNull()
    expect(defaultOutcome(typed(near), 1_000, seenCard)).toBe("got_it")
    expect(defaultOutcome(typed(near), 7_000, seenCard)).toBe("tough")
  })

  it("takes the timing nudge over the default", () => {
    expect(defaultOutcome(typed(exact), 1_000, seenCard)).toBe("easy")
    expect(defaultOutcome(typed(exact), 1_000, newCard)).toBe("got_it")
  })

  it("is got it in simple mode wherever the nudge says tough or easy (#133)", () => {
    const flip = { kind: "flip", answer: "gato" } as const
    expect(defaultOutcome(typed(exact), 1_000, seenCard, "simple")).toBe(
      "got_it"
    )
    expect(defaultOutcome(typed(near), 7_000, seenCard, "simple")).toBe(
      "got_it"
    )
    expect(defaultOutcome(flip, 7_000, seenCard, "simple")).toBe("got_it")
    expect(defaultOutcome(flip, 13_000, seenCard, "simple")).toBe("missed")
    expect(defaultOutcome(typed(near), 4_000, seenCard, "simple")).toBeNull()
  })

  it("nudges in full mode exactly as in assistive", () => {
    expect(defaultOutcome(typed(exact), 1_000, seenCard, "full")).toBe("easy")
    expect(defaultOutcome(typed(wrong), 1_000, seenCard, "full")).toBe("missed")
  })

  it("is got it for a flip, moved down by a slow one", () => {
    const flip = { kind: "flip", answer: "gato" } as const
    expect(defaultOutcome(flip, null, seenCard)).toBe("got_it")
    expect(defaultOutcome(flip, 1_000, seenCard)).toBe("got_it")
    expect(defaultOutcome(flip, 7_000, seenCard)).toBe("tough")
    expect(defaultOutcome(flip, 13_000, seenCard)).toBe("missed")
  })
})
