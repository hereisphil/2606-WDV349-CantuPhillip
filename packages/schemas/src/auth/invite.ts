import { z } from "zod"

/**
 * A beta invite code (#191): 26 characters of Crockford's base32, 130 random
 * bits. It has no I, L, O or U, and reads a typed O as 0 and I or L as 1.
 */
export const INVITE_CODE_ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ"
export const INVITE_CODE_LENGTH = 26

const INVITE_CODE_PATTERN = new RegExp(
  `^[${INVITE_CODE_ALPHABET}]{${String(INVITE_CODE_LENGTH)}}$`
)

/**
 * A code as typed or pasted, in the form that is hashed: no spaces or dashes,
 * capitals, and Crockford's look-alikes read as the digits they were (O, I, L).
 */
export function normalizeInviteCode(code: string): string {
  return code
    .replace(/[\s-]/g, "")
    .toUpperCase()
    .replace(/O/g, "0")
    .replace(/[IL]/g, "1")
}

/** True when a code has the shape of one: right length, right letters. */
export function isInviteCodeShape(code: string): boolean {
  return INVITE_CODE_PATTERN.test(normalizeInviteCode(code))
}

/** The invite code field: checked for shape here, and for being unused by the API. */
export const inviteCodeSchema = z
  .string()
  .refine(isInviteCodeShape, "Enter the invite code from your invitation.")
