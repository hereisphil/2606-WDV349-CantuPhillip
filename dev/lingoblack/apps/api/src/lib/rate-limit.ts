import { sql } from "drizzle-orm"
import type { Context, MiddlewareHandler } from "hono"

import { database, type Database } from "../db/client"
import { rateLimits } from "../db/schema"
import type { AppEnv } from "../env"
import { errorResponse } from "./errors"
import { viewerId } from "./viewer"

/** At most `max` in each window of `windowSeconds`: requests, or what `cost` counts. */
export type Limit = { windowSeconds: number; max: number }

export type Decision =
  { allowed: true } | { allowed: false; retryAfter: number }

/**
 * Counts `cost` (a request, or the reviews it saves) against `key` in D1, in one
 * statement so simultaneous requests can't slip by. Refusals count too.
 */
export async function consume(
  db: Database,
  key: string,
  { windowSeconds, max }: Limit,
  now: number,
  cost = 1
): Promise<Decision> {
  const windowMs = windowSeconds * 1000
  // `last_request` holds when this key's window started. A finished window
  // starts again at `cost`.
  const windowOver = sql`${now} - ${rateLimits.lastRequest} >= ${windowMs}`
  const [row] = await db
    .insert(rateLimits)
    .values({ id: key, key, count: cost, lastRequest: now })
    .onConflictDoUpdate({
      target: rateLimits.key,
      set: {
        count: sql`case when ${windowOver} then ${cost} else ${rateLimits.count} + ${cost} end`,
        lastRequest: sql`case when ${windowOver} then ${now} else ${rateLimits.lastRequest} end`,
      },
    })
    .returning({ count: rateLimits.count, startedAt: rateLimits.lastRequest })

  if (row === undefined || row.count <= max) return { allowed: true }
  const retryAfter = Math.ceil((row.startedAt + windowMs - now) / 1000)
  return { allowed: false, retryAfter: Math.max(1, retryAfter) }
}

/** The `rate_limits` key for a route and one learner. */
export function learnerKey(route: string, userId: string): string {
  return `lingoblack|${route}|learner:${userId}`
}

/** An IPv6 address's eight groups, `::` filled in, each four digits. */
function ipv6Groups(address: string): string[] {
  const [head = "", tail] = address.split("::")
  const left = head === "" ? [] : head.split(":")
  if (tail === undefined) return left.map((group) => group.padStart(4, "0"))
  const right = tail === "" ? [] : tail.split(":")
  const zeros = Array<string>(8 - left.length - right.length).fill("0")
  return [...left, ...zeros, ...right].map((group) => group.padStart(4, "0"))
}

/**
 * What one address counts as: itself for IPv4, its /64 for IPv6, since one
 * subscriber gets a whole /64 to rotate through. Better Auth does the same (#184).
 */
export function addressNetwork(address: string): string {
  const lower = address.toLowerCase()
  if (!lower.includes(":")) return lower
  const mapped = /^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/.exec(lower)
  if (mapped?.[1] !== undefined) return mapped[1]
  return `${ipv6Groups(lower).slice(0, 4).join(":")}::/64`
}

/** The `rate_limits` key for a route and the network a request came from. */
function addressKey(c: Context<AppEnv>, route: string): string {
  // Cloudflare sets this itself. Locally there is none, so one count is shared.
  const address = c.req.header("cf-connecting-ip")
  const network = address === undefined ? "local" : addressNetwork(address)
  return `lingoblack|${route}|address:${network}`
}

/** `429 RATE_LIMITED` with `Retry-After`, or `null` when every limit allowed it. */
export function refusal(
  c: Context<AppEnv>,
  decisions: readonly Decision[]
): Response | null {
  const waits = decisions.flatMap((decision) =>
    decision.allowed ? [] : [decision.retryAfter]
  )
  if (waits.length === 0) return null

  c.header("Retry-After", String(Math.max(...waits)))
  return errorResponse(c, "RATE_LIMITED")
}

/**
 * Limits a route per learner and per address. Mount after `requireViewer`.
 * A refusal is `429 RATE_LIMITED` with `Retry-After` in seconds.
 */
export function limitRequests(
  route: string,
  limits: { perLearner: Limit; perAddress: Limit }
): MiddlewareHandler<AppEnv> {
  return async (c, next) => {
    const db = database(c.env.DB)
    const now = Date.now()

    const decisions = await Promise.all([
      consume(db, learnerKey(route, viewerId(c)), limits.perLearner, now),
      consume(db, addressKey(c, route), limits.perAddress, now),
    ])
    return refusal(c, decisions) ?? next()
  }
}

/**
 * Limits a route per learner alone. Mount after `requireViewer`. One count per
 * request, half of `limitRequests`' writes, for reads the app makes often.
 */
function limitLearner(route: string, limit: Limit): MiddlewareHandler<AppEnv> {
  return async (c, next) => {
    const decision = await consume(
      database(c.env.DB),
      learnerKey(route, viewerId(c)),
      limit,
      Date.now()
    )
    return refusal(c, [decision]) ?? next()
  }
}

/**
 * Reads of one learner's data, shared by the dashboard, history and study
 * routes. Saving a review refetches two of them, so this is twice the review limit.
 */
export const READ_LIMIT: Limit = { windowSeconds: 60, max: 120 }

/** Every route that reads a learner's data counts here (#182). */
export const limitReads = limitLearner("reads", READ_LIMIT)

/**
 * Limits a public route per address alone: a visitor has no learner id.
 * The same `429 RATE_LIMITED` refusal as `limitRequests`.
 */
export function limitAddress(
  route: string,
  limit: Limit
): MiddlewareHandler<AppEnv> {
  return async (c, next) => {
    const decision = await consume(
      database(c.env.DB),
      addressKey(c, route),
      limit,
      Date.now()
    )
    return refusal(c, [decision]) ?? next()
  }
}
