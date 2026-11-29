/**
 * The beta invite code from an invite link (#191), kept for this tab so it
 * survives a detour through the catalog before sign-up. Never sent anywhere else.
 */

const STORAGE_KEY = "lingoblack.invite"

/** Keeps `code` for this tab, when it is a non-blank string. */
export function keepInvite(code: unknown): void {
  if (typeof code !== "string" || code.trim() === "") return
  try {
    sessionStorage.setItem(STORAGE_KEY, code.trim())
  } catch {
    // Storage can be off (private mode). The link still fills the field.
  }
}

/** The code kept for this tab, or "". */
export function keptInvite(): string {
  try {
    return sessionStorage.getItem(STORAGE_KEY) ?? ""
  } catch {
    return ""
  }
}

/** Forgets the code once it has made an account. */
export function forgetInvite(): void {
  try {
    sessionStorage.removeItem(STORAGE_KEY)
  } catch {
    // Nothing was kept.
  }
}

/** Keeps the `?invite=` of the page the visitor landed on, whatever page it is. */
export function keepInviteFromUrl(): void {
  keepInvite(new URLSearchParams(window.location.search).get("invite"))
}
