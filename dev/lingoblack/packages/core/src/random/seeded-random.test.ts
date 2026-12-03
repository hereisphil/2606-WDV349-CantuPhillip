import { describe, expect, it } from "vitest"
import { seededRandom } from "./seeded-random"

const take = (random: () => number, count: number): number[] =>
  Array.from({ length: count }, random)

describe("seededRandom", () => {
  it("gives the same numbers for the same seed", () => {
    expect(take(seededRandom("es-starter"), 5)).toEqual(
      take(seededRandom("es-starter"), 5)
    )
    expect(take(seededRandom(42), 5)).toEqual(take(seededRandom(42), 5))
  })

  it("gives different numbers for different seeds", () => {
    expect(take(seededRandom("es-starter"), 5)).not.toEqual(
      take(seededRandom("fr-starter"), 5)
    )
  })

  it("stays in [0, 1) and spreads over it", () => {
    const numbers = take(seededRandom(7), 10_000)
    expect(numbers.every((n) => n >= 0 && n < 1)).toBe(true)
    const quarters = [0, 1, 2, 3].map(
      (q) => numbers.filter((n) => Math.floor(n * 4) === q).length
    )
    for (const count of quarters) {
      expect(count).toBeGreaterThan(2_300)
      expect(count).toBeLessThan(2_700)
    }
  })
})
