import type { AnswerOutcome } from "../srs/outcome"

/**
 * The homepage's one-word demo (#292): meet a word, flip it, say how well you knew it.
 * `flippedAt` fixes the due times shown, so they don't shift while the visitor decides.
 */
export type WordDemoState =
  | { readonly status: "meet" }
  | { readonly status: "flipped"; readonly flippedAt: Date }
  | {
      readonly status: "picked"
      readonly flippedAt: Date
      readonly outcome: AnswerOutcome
    }

export type WordDemoEvent =
  | { readonly type: "FLIP"; readonly now: Date }
  | { readonly type: "PICK"; readonly outcome: AnswerOutcome }
  | { readonly type: "RESTART" }

export const startWordDemo: WordDemoState = { status: "meet" }

export function wordDemoReducer(
  state: WordDemoState,
  event: WordDemoEvent
): WordDemoState {
  switch (event.type) {
    case "FLIP":
      return state.status === "meet"
        ? { status: "flipped", flippedAt: event.now }
        : state
    case "PICK":
      return state.status === "flipped"
        ? {
            status: "picked",
            flippedAt: state.flippedAt,
            outcome: event.outcome,
          }
        : state
    case "RESTART":
      return state.status === "meet" ? state : startWordDemo
  }
}
