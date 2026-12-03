/** A form saved again and again (#244): `form` keys a fresh copy per save,
 * and "saved" shows only until the learner edits or sends it again. */
export type SavedNoticeState =
  | { readonly status: "editing"; readonly form: number }
  | { readonly status: "saved"; readonly form: number }

export type SavedNoticeEvent =
  | { readonly type: "SAVED" }
  /** A field changed, or the form was sent again. */
  | { readonly type: "EDITED" }

export const startSavedNotice: SavedNoticeState = { status: "editing", form: 0 }

export function savedNoticeReducer(
  state: SavedNoticeState,
  event: SavedNoticeEvent
): SavedNoticeState {
  switch (event.type) {
    case "SAVED":
      return { status: "saved", form: state.form + 1 }
    case "EDITED":
      return state.status === "saved"
        ? { status: "editing", form: state.form }
        : state
    default:
      return state
  }
}
