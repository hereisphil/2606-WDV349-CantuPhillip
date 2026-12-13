/** A menu that fades out before it leaves the page (#123). While `closing`
 * it still shows, fading, so it can't be dropped on the frame it closes. */
export type MenuState =
  | { readonly status: "closed" }
  | { readonly status: "open" }
  | { readonly status: "closing" }

export type MenuEvent =
  /** The menu button: opens a closed menu, closes an open one, and brings
   * back one that is still fading out. */
  | { readonly type: "TOGGLE" }
  /** Escape, or a link in the menu. */
  | { readonly type: "CLOSE" }
  /** The fade-out has finished, so the menu can leave the page. */
  | { readonly type: "FADED_OUT" }

export const startMenu: MenuState = { status: "closed" }

export function menuReducer(state: MenuState, event: MenuEvent): MenuState {
  switch (event.type) {
    case "TOGGLE":
      return state.status === "open"
        ? { status: "closing" }
        : { status: "open" }
    case "CLOSE":
      return state.status === "open" ? { status: "closing" } : state
    case "FADED_OUT":
      // Late from an earlier close, after the menu opened again: ignore it.
      return state.status === "closing" ? { status: "closed" } : state
    default:
      return state
  }
}
