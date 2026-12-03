import { describe, expect, it } from "vitest"
import {
  EXERCISES,
  exerciseAnswers,
  exerciseKind,
  type Exercise,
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
