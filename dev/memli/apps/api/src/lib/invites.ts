import {
  INVITE_CODE_ALPHABET,
  INVITE_CODE_LENGTH,
  isInviteCodeShape,
  normalizeInviteCode,
} from "@workspace/schemas/auth/invite"
import { and, eq, isNull, type SQL } from "drizzle-orm"

import type { Database } from "../db/client"
import { invites } from "../db/schema"

/**
 * Beta invite codes (#191). The database keeps only a code's SHA-256 hash: a
 * code is 130 random bits, so a plain hash can't be guessed back. README, "Invite codes".
 */

/** A new random code, as `db:create-invites` prints it. */
export function generateInviteCode(): string {
  // 256 is a multiple of 32, so `byte % 32` picks every letter equally often.
  const bytes = crypto.getRandomValues(new Uint8Array(INVITE_CODE_LENGTH))
  return Array.from(bytes, (byte) => INVITE_CODE_ALPHABET[byte % 32]).join("")
}

/** The hex SHA-256 of a code as typed, after `normalizeInviteCode`. */
export async function inviteCodeHash(code: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(normalizeInviteCode(code))
  )
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0")
  ).join("")
}

/** The hash of a sign-up body's `inviteCode`, or `null` when it has none of the right shape. */
export async function bodyInviteHash(body: unknown): Promise<string | null> {
  const code =
    typeof body === "object" && body !== null
      ? (body as Record<string, unknown>).inviteCode
      : undefined
  if (typeof code !== "string" || !isInviteCodeShape(code)) return null
  return inviteCodeHash(code)
}

/** Neither claimed nor revoked. */
const open = (hash: string): SQL | undefined =>
  and(
    eq(invites.codeHash, hash),
    isNull(invites.claimedAt),
    isNull(invites.revokedAt)
  )

/** True when the code can still make an account. Read-only: the claim comes later. */
export async function isInviteOpen(
  db: Database,
  hash: string
): Promise<boolean> {
  const [row] = await db
    .select({ hash: invites.codeHash })
    .from(invites)
    .where(open(hash))
  return row !== undefined
}

/**
 * Marks the code used, in one statement, so of two sign-ups racing with it
 * exactly one wins. Returns false for the other, and for a used or revoked code.
 */
export async function claimInvite(
  db: Database,
  hash: string,
  now: Date
): Promise<boolean> {
  const result = await db
    .update(invites)
    .set({ claimedAt: now })
    .where(open(hash))
    .run()
  return result.meta.changes === 1
}

/** Names the account a claimed code made, once its `users` row exists. */
export async function recordInviteAccount(
  db: Database,
  hash: string,
  userId: string
): Promise<void> {
  await db
    .update(invites)
    .set({ claimedBy: userId })
    .where(and(eq(invites.codeHash, hash), isNull(invites.claimedBy)))
}

/**
 * Gives a claimed code back when the sign-up that claimed it made no account.
 * Only that claim: the same `claimed_at`, and no account named yet.
 */
export async function releaseInvite(
  db: Database,
  hash: string,
  claimedAt: Date
): Promise<void> {
  await db
    .update(invites)
    .set({ claimedAt: null })
    .where(
      and(
        eq(invites.codeHash, hash),
        eq(invites.claimedAt, claimedAt),
        isNull(invites.claimedBy)
      )
    )
}
