import { z } from "zod"

/**
 * Every error the API can send. Stable codes, never sentences: clients map them
 * to copy (docs/i18n.md). Renaming one is a breaking change; adding one is not.
 */
export const apiErrorCodeSchema = z.enum([
  /** The request's body or query string is not what the route accepts. */
  "INVALID_REQUEST",
  /** No route matched, or the thing asked for does not exist. */
  "NOT_FOUND",
  /** The request has no session, or its session has ended. Sign in again. */
  "UNAUTHORIZED",
  /** A write that didn't come from LingoBlack's own pages. */
  "FORBIDDEN",
  /** Too many requests in a short time. Wait, then try again. */
  "RATE_LIMITED",
  /** The server failed. The details are in its log, never in the response. */
  "INTERNAL_ERROR",
])

export type ApiErrorCode = z.infer<typeof apiErrorCodeSchema>

/**
 * Which limit refused a `RATE_LIMITED` request, when a client should tell it
 * apart. `daily_reviews`: the learner's reviews for the day are used up (#231).
 */
export const rateLimitNameSchema = z.enum(["daily_reviews"])

export type RateLimitName = z.infer<typeof rateLimitNameSchema>

/** The body of every non-2xx API response. */
export const apiErrorSchema = z.object({
  error: z.object({
    code: apiErrorCodeSchema,
    /** Only on some `RATE_LIMITED` answers. `Retry-After` says how long to wait. */
    limit: rateLimitNameSchema.optional(),
  }),
})

export type ApiError = z.infer<typeof apiErrorSchema>
