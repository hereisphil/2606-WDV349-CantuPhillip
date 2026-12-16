import { z } from "zod"

/** Longest id the API accepts. Seeded ids are under 30 characters. */
export const MAX_ID_LENGTH = 64

/**
 * A course, card or mnemonic id: a slug, never empty and never unbounded.
 * Ids reach URLs and file names, so `../`, `/` and `%` are refused (#185).
 */
export const idSchema = z
  .string()
  .min(1)
  .max(MAX_ID_LENGTH)
  .regex(/^[a-z0-9._-]+$/, "Use only a-z, 0-9, dot, dash and underscore")
  .refine((id) => id !== "." && id !== "..", "Not a path segment")
