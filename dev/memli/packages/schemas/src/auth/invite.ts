import { z } from "zod"

/**
 * A beta invite code (#191): 26 characters of Crockford's base32, 130 random
 * bits. No I, L, O or U, so a code read aloud or copied by hand stays right.
 */
export const INVITE_CODE_ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ"
export const INVITE_CODE_LENGTH = 26

const INVITE_CODE_PATTERN = new RegExp(
  `^[${INVITE_CODE_ALPHABET}]{${String(INVITE_CODE_LENGTH)}}$`
)

/** A code as typed or pasted, in the form that is hashed: no spaces or dashes, capitals. */
export function normalizeInviteCode(code: string): string {
  return code.replace(/[\s-]/g, "").toUpperCase()
}

/** True when a code has the shape of one: right length, right letters. */
export function isInviteCodeShape(code: string): boolean {
  return INVITE_CODE_PATTERN.test(normalizeInviteCode(code))
}

/** The invite code field: checked for shape here, and for being unused by the API. */
export const inviteCodeSchema = z
  .string()
  .refine(isInviteCodeShape, "Enter the invite code from your invitation.")
