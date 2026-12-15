import { describe, expect, it } from "vitest"
import { seededRandom } from "../random/seeded-random"
import { applyOutcome } from "../srs/outcome"
import { createProgress, type CardProgress } from "../srs/progress"
import {
  checksSpelling,
  EXERCISES,
  exerciseAnswers,
  exerciseKind,
  exerciseLanguage,
  exerciseOtherWords,
  pickExercise,
  spellingDue,
  type Exercise,
  type ExerciseMaterials,
} from "./exercise"

const casa = { term: "casa", answers: ["house", "home"] }

describe("exerciseKind", () => {
  it("types the two typed exercises and flips the other two", () => {
    expect(
      Object.fromEntries(EXERCISES.map((e) => [e, exerciseKind(e)]))
    ).toEqual({
      "meaning-typed": "typed",
      "listening-flip": "flip",
      "term-typed": "typed",
      "picture-flip": "flip",
    })
  })
})

describe("exerciseAnswers", () => {
  const answersFor = (exercise: Exercise): readonly string[] =>
    exerciseAnswers({ ...casa, exercise })

  it("asks for the meanings when the word is the prompt", () => {
    expect(answersFor("meaning-typed")).toEqual(["house", "home"])
    expect(answersFor("listening-flip")).toEqual(["house", "home"])
  })

  it("asks for the word when its meaning or a picture is the prompt", () => {
    expect(answersFor("term-typed")).toEqual(["casa"])
    expect(answersFor("picture-flip")).toEqual(["casa"])
  })
})

describe("exerciseOtherWords", () => {
  const ser = { term: "ser", answers: ["to be"], sameMeaning: ["estar"] }
  const otherWordsFor = (exercise: Exercise): readonly string[] =>
    exerciseOtherWords({ ...ser, exercise })

  it("accepts the other words when the meaning or a picture is the prompt", () => {
    expect(otherWordsFor("term-typed")).toEqual(["estar"])
    expect(otherWordsFor("picture-flip")).toEqual(["estar"])
  })

  it("has none when the word is the prompt, or when no word shares it", () => {
    expect(otherWordsFor("meaning-typed")).toEqual([])
    expect(otherWordsFor("listening-flip")).toEqual([])
    expect(exerciseOtherWords({ ...casa, exercise: "term-typed" })).toEqual([])
  })
})

describe("exerciseLanguage", () => {
  const languages = { learning: "fr", answer: "en" }

  it("is the learning language when the word is asked", () => {
    expect(exerciseLanguage("term-typed", languages)).toBe("fr")
    expect(exerciseLanguage("picture-flip", languages)).toBe("fr")
  })

  it("is the answer language when the meaning is asked", () => {
    expect(exerciseLanguage("meaning-typed", languages)).toBe("en")
    expect(exerciseLanguage("listening-flip", languages)).toBe("en")
  })
})

describe("pickExercise", () => {
  const now = new Date("2026-11-10T15:00:00.000Z")
  const later = new Date("2026-11-20T15:00:00.000Z")
  const fresh = createProgress("card_casa", now)
  const inReview = applyOutcome(fresh, "got_it", now).progress
  const learning = applyOutcome(fresh, "missed", now).progress
  const relearning = applyOutcome(inReview, "missed", later).progress
  const everything: ExerciseMaterials = { audio: true, meaningPicture: true }
  const nothing: ExerciseMaterials = { audio: false, meaningPicture: false }

  /** Every exercise picked over many draws. */
  const picks = (
    progress: CardProgress,
    materials: ExerciseMaterials
  ): Set<Exercise> => {
    const random = seededRandom("picks")
    return new Set(
      Array.from({ length: 200 }, () =>
        pickExercise(progress, materials, random)
      )
    )
  }

  it("tests a word not yet answered right as today: see the word, type the meaning", () => {
    expect(inReview.state).toBe("review")
    for (const progress of [fresh, learning, relearning]) {
      expect(picks(progress, everything)).toEqual(new Set(["meaning-typed"]))
    }
  })

  it("gives a word in review any exercise it has", () => {
    expect(picks(inReview, everything)).toEqual(new Set(EXERCISES))
  })

  it("offers listening only with audio, and a picture only with a meaning picture", () => {
    expect(picks(inReview, nothing)).toEqual(
      new Set(["meaning-typed", "term-typed"])
    )
    expect(picks(inReview, { audio: true, meaningPicture: false })).toEqual(
      new Set(["meaning-typed", "term-typed", "listening-flip"])
    )
    expect(picks(inReview, { audio: false, meaningPicture: true })).toEqual(
      new Set(["meaning-typed", "term-typed", "picture-flip"])
    )
  })

  it("picks evenly by the randomness it is given", () => {
    expect(pickExercise(inReview, everything, () => 0)).toBe("meaning-typed")
    expect(pickExercise(inReview, everything, () => 0.25)).toBe(
      "listening-flip"
    )
    expect(pickExercise(inReview, everything, () => 0.5)).toBe("term-typed")
    expect(pickExercise(inReview, everything, () => 0.999)).toBe("picture-flip")
  })

  it("is repeatable with a seeded random source", () => {
    const run = (): Exercise[] => {
      const random = seededRandom("es-starter")
      return Array.from({ length: 10 }, () =>
        pickExercise(inReview, everything, random)
      )
    }
    expect(run()).toEqual(run())
  })

  it("survives a random source that returns 1", () => {
    expect(pickExercise(inReview, nothing, () => 1)).toBe("term-typed")
  })

  it("asks for the word in its language when its spelling is due (#147)", () => {
    const strict = { ...everything, spellingDue: true }
    expect(picks(inReview, strict)).toEqual(new Set(["term-typed"]))
    expect(picks(learning, strict)).toEqual(new Set(["meaning-typed"]))
  })
})

describe("spellingDue (#147)", () => {
  const now = new Date("2026-11-10T15:00:00.000Z")
  const later = new Date("2026-11-20T15:00:00.000Z")
  const fresh = createProgress("card_casa", now)
  const inReview = applyOutcome(fresh, "got_it", now).progress
  const spelled = applyOutcome(fresh, "got_it", now).progress

  it("is due for a word in review with no spelling track yet", () => {
    expect(spellingDue(inReview, undefined, now)).toBe(true)
  })

  it("follows the spelling track's own due date", () => {
    expect(spellingDue(inReview, spelled, now)).toBe(false)
    expect(spellingDue(inReview, spelled, later)).toBe(true)
  })

  it("waits until the word's meaning is learned", () => {
    expect(spellingDue(fresh, undefined, now)).toBe(false)
  })
})

describe("checksSpelling (#147)", () => {
  it("checks only the word typed in the learning language", () => {
    expect(EXERCISES.filter(checksSpelling)).toEqual(["term-typed"])
  })
})
