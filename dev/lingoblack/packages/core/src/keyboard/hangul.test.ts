import { describe, expect, it } from "vitest"

import { deleteJamo, typeJamo } from "./hangul"

/** Types each jamo in turn, as the on-screen keyboard does. */
function typed(jamo: string, before = ""): string {
  return Array.from(jamo).reduce(typeJamo, before)
}

describe("typeJamo", () => {
  it.each([
    ["ㅎㅏㄴㄱㅜㄱㅇㅓ", "한국어"],
    ["ㅅㅏㄹㅏㅇ", "사랑"],
    ["ㅇㅏㄴㄴㅕㅇㅎㅏㅅㅔㅇㅛ", "안녕하세요"],
    ["ㄱㅗㅏ", "과"],
    ["ㅇㅜㅓㄴ", "원"],
    ["ㅇㅡㅣㅅㅏ", "의사"],
    ["ㅇㅣㄹㄱㄷㅏ", "읽다"],
    ["ㅇㅣㄹㄱㅓ", "일거"],
    ["ㄱㅏㅂㅅ", "값"],
    ["ㄸㅏㄹㄸㅏ", "딸따"],
    ["ㅃㅏㅃ", "빠ㅃ"],
  ])("composes %s into %s", (jamo, word) => {
    expect(typed(jamo)).toBe(word)
  })

  it("moves a final consonant on to the next syllable", () => {
    expect(typeJamo("한", "ㅏ")).toBe("하나")
  })

  it("leaves lone consonants and vowels as they are", () => {
    expect(typed("ㅋㅋ")).toBe("ㅋㅋ")
    expect(typed("ㅏㅏ")).toBe("ㅏㅏ")
  })

  it("adds anything else as it is, after text of any kind", () => {
    expect(typeJamo("hello ", "ㅎ")).toBe("hello ㅎ")
    expect(typeJamo("한", " ")).toBe("한 ")
    expect(typeJamo("a", "ㅏ")).toBe("aㅏ")
  })
})

describe("deleteJamo", () => {
  it.each([
    ["한", "하"],
    ["하", "ㅎ"],
    ["ㅎ", ""],
    ["과", "고"],
    ["값", "갑"],
    ["ㅘ", "ㅗ"],
    ["abc", "ab"],
    ["", ""],
    ["a😀", "a"],
  ])("takes the last jamo off %j", (before, after) => {
    expect(deleteJamo(before)).toBe(after)
  })

  it("undoes typing, one jamo at a time", () => {
    let text = typed("ㅇㅣㄹㄱㄷㅏ")
    const steps: string[] = []
    while (text !== "") {
      text = deleteJamo(text)
      steps.push(text)
    }
    expect(steps).toEqual(["읽ㄷ", "읽", "일", "이", "ㅇ", ""])
  })
})
