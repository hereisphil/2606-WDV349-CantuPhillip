import { deleteJamo, typeJamo } from "./hangul"

/**
 * The answer field with its on-screen keys (#147): what is typed, where the caret is, the
 * full keyboard's shift, and a held key's variants. Rules: packages/core/README.md, "Keyboard".
 */
export type AnswerFieldState = {
  readonly value: string
  /** Where the caret goes after the next render, in UTF-16 units, as an input counts them. */
  readonly caret: number
  /** The full keyboard for a script an English keyboard lacks: hidden, or its small or capital keys. */
  readonly keyboard: "hidden" | "lower" | "upper"
  readonly held: HeldKey
}

/** A key held down on a desktop keyboard, offering its variants: e for é è ê ë. */
export type HeldKey =
  | { readonly status: "none" }
  | {
      readonly status: "holding"
      readonly key: string
      readonly variants: readonly string[]
    }

/** The selection an event applies to, read from the input as it happens. */
type Selection = { readonly start: number; readonly end: number }

export type AnswerFieldEvent =
  /** The learner typed in the field itself, or pasted. */
  | { type: "CHANGE"; value: string; caret: number }
  /** An on-screen key. `compose` joins Korean jamo into syllables (`typeJamo`). */
  | ({ type: "INSERT"; text: string; compose: boolean } & Selection)
  /** The on-screen Backspace. Composing, it takes back one jamo (`deleteJamo`). */
  | ({ type: "BACKSPACE"; compose: boolean } & Selection)
  /** A desktop key repeating: its variants show. Nothing with no variants. */
  | { type: "HOLD"; key: string; variants: readonly string[] }
  /** A variant picked: it replaces the held key typed just before the caret. */
  | ({ type: "CHOOSE"; variant: string } & Selection)
  /** The held key's variants close with nothing picked. */
  | { type: "RELEASE" }
  | { type: "TOGGLE_KEYBOARD" }
  | { type: "SHIFT" }

const NOT_HELD: HeldKey = { status: "none" }

/** An empty field. The full keyboard starts shown where the learner has asked for it. */
export function startAnswerField(
  keyboard: AnswerFieldState["keyboard"] = "hidden"
): AnswerFieldState {
  return { value: "", caret: 0, keyboard, held: NOT_HELD }
}

export function answerFieldReducer(
  state: AnswerFieldState,
  event: AnswerFieldEvent
): AnswerFieldState {
  switch (event.type) {
    case "CHANGE":
      return { ...state, value: event.value, caret: event.caret }
    case "INSERT": {
      const { before, after } = split(state.value, event)
      const typed = event.compose
        ? typeJamo(before, event.text)
        : before + event.text
      return {
        ...state,
        value: typed + after,
        caret: typed.length,
        // Shift holds for one key, as on a phone.
        keyboard: state.keyboard === "upper" ? "lower" : state.keyboard,
        held: NOT_HELD,
      }
    }
    case "BACKSPACE": {
      const { before, after } = split(state.value, event)
      // A selection is deleted whole; otherwise one character, or one jamo.
      const kept =
        event.start !== event.end
          ? before
          : event.compose
            ? deleteJamo(before)
            : Array.from(before).slice(0, -1).join("")
      return {
        ...state,
        value: kept + after,
        caret: kept.length,
        held: NOT_HELD,
      }
    }
    case "HOLD":
      if (event.variants.length === 0) return state
      if (state.held.status === "holding" && state.held.key === event.key) {
        return state
      }
      return {
        ...state,
        held: { status: "holding", key: event.key, variants: event.variants },
      }
    case "CHOOSE": {
      if (state.held.status !== "holding") return state
      const { before, after } = split(state.value, event)
      // The held key was typed once before its repeats were held back.
      const base = before.endsWith(state.held.key)
        ? before.slice(0, -state.held.key.length)
        : before
      const chosen = base + event.variant
      return {
        ...state,
        value: chosen + after,
        caret: chosen.length,
        held: NOT_HELD,
      }
    }
    case "RELEASE":
      return state.held.status === "none" ? state : { ...state, held: NOT_HELD }
    case "TOGGLE_KEYBOARD":
      return {
        ...state,
        keyboard: state.keyboard === "hidden" ? "lower" : "hidden",
      }
    case "SHIFT":
      return state.keyboard === "hidden"
        ? state
        : {
            ...state,
            keyboard: state.keyboard === "upper" ? "lower" : "upper",
          }
  }
}

/** The value either side of the selection, clamped to it. */
function split(
  value: string,
  { start, end }: Selection
): { before: string; after: string } {
  const from = Math.max(0, Math.min(start, value.length))
  const to = Math.max(from, Math.min(end, value.length))
  return { before: value.slice(0, from), after: value.slice(to) }
}
