/// <reference types="node" />
import { readdirSync } from "node:fs"
import { join } from "node:path"
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest"

import {
  feedback,
  rateLimits,
  requestCounts,
  sessions,
  verifications,
} from "../db/schema"
import { addUsers, startTestApi, VIEWER_ID, type TestApi } from "../db/test-d1"
import { apiRoot } from "../db/test-database"
import { deleteExpiredRows, RATE_LIMIT_ROW_MS } from "./cleanup"
import type { Limit } from "./rate-limit"

const now = new Date("2026-11-20T04:00:00.000Z").getTime()
const minute = 60_000
const day = 24 * 60 * minute

let api: TestApi

beforeAll(async () => {
  api = await startTestApi()
})

afterAll(async () => {
  await api.stop()
})

beforeEach(async () => {
  await api.reset()
  await addUsers(api.db)
})

describe("deleteExpiredRows", () => {
  it("deletes rate-limit rows idle for more than a day, and keeps the rest", async () => {
    await api.db.insert(rateLimits).values([
      {
        id: "old",
        key: "old",
        count: 3,
        lastRequest: now - day - minute,
      },
      {
        id: "recent",
        key: "recent",
        count: 3,
        lastRequest: now - day + minute,
      },
    ])

    await deleteExpiredRows(api.db, now)

    const left = await api.db.select({ key: rateLimits.key }).from(rateLimits)
    expect(left).toEqual([{ key: "recent" }])
  })

  it("deletes LingoBlack's own counts a day after their window started", async () => {
    await api.db.insert(requestCounts).values([
      { key: "old", count: 3, windowStart: now - day - minute },
      { key: "recent", count: 3, windowStart: now - day + minute },
    ])

    await deleteExpiredRows(api.db, now)

    const left = await api.db
      .select({ key: requestCounts.key })
      .from(requestCounts)
    expect(left).toEqual([{ key: "recent" }])
  })

  it("deletes expired sessions, with their IP address and user agent", async () => {
    const session = {
      userId: VIEWER_ID,
      ipAddress: "203.0.113.7",
      userAgent: "Mozilla/5.0",
    }
    await api.db.insert(sessions).values([
      {
        ...session,
        id: "ended",
        token: "ended",
        expiresAt: new Date(now - minute),
      },
      {
        ...session,
        id: "live",
        token: "live",
        expiresAt: new Date(now + minute),
      },
    ])

    await deleteExpiredRows(api.db, now)

    const left = await api.db.select({ id: sessions.id }).from(sessions)
    expect(left).toEqual([{ id: "live" }])
  })

  it("deletes expired verification codes", async () => {
    await api.db.insert(verifications).values([
      {
        id: "ended",
        identifier: "a",
        value: "x",
        expiresAt: new Date(now - minute),
      },
      {
        id: "live",
        identifier: "b",
        value: "y",
        expiresAt: new Date(now + minute),
      },
    ])

    await deleteExpiredRows(api.db, now)

    const left = await api.db
      .select({ id: verifications.id })
      .from(verifications)
    expect(left).toEqual([{ id: "live" }])
  })

  it("deletes feedback 30 days after it was sent, and keeps newer notes", async () => {
    const note = { userId: VIEWER_ID, message: "Hi", page: "/dashboard" }
    await api.db.insert(feedback).values([
      {
        ...note,
        id: "old",
        createdAt: new Date(now - 30 * day - minute),
      },
      {
        ...note,
        id: "recent",
        createdAt: new Date(now - 30 * day + minute),
      },
    ])

    await deleteExpiredRows(api.db, now)

    const left = await api.db.select({ id: feedback.id }).from(feedback)
    expect(left).toEqual([{ id: "recent" }])
  })
})

describe("how long a request count is kept", () => {
  const isLimit = (value: unknown): value is Limit =>
    typeof value === "object" && value !== null && "windowSeconds" in value

  /** A limit exported alone, or the limits of a group like `{ perLearner, perAddress }`. */
  function limitsIn(value: unknown): Limit[] {
    if (isLimit(value)) return [value]
    return typeof value === "object" && value !== null
      ? Object.values(value).filter(isLimit)
      : []
  }

  /** Every limit the route files and the limiter export, by export name. */
  async function exportedLimits(): Promise<[name: string, limit: Limit][]> {
    const routes = readdirSync(join(apiRoot, "src/routes"))
      .filter((file) => !file.endsWith(".test.ts"))
      .map((file) => file.replace(/\.ts$/, ""))
    const modules = await Promise.all([
      import("./rate-limit"),
      ...routes.map(
        (route) =>
          import(`../routes/${route}.ts`) as Promise<Record<string, unknown>>
      ),
    ])
    return modules.flatMap((module) =>
      Object.entries(module).flatMap(([name, value]) =>
        // The feedback caps count the notes kept, not rows the cleanup deletes.
        name === "FEEDBACK_CAPS"
          ? []
          : limitsIn(value).map((limit): [string, Limit] => [name, limit])
      )
    )
  }

  it("is as long as the longest limit's window, so the nightly delete resets none", async () => {
    const limits = await exportedLimits()

    // If a refactor hid the limits, the check below would pass with none.
    expect(limits.map(([name]) => name)).toEqual(
      expect.arrayContaining(["READ_LIMIT", "REVIEW_BUDGET", "CATALOG_LIMIT"])
    )
    for (const [name, limit] of limits) {
      expect(limit.windowSeconds * 1000, name).toBeLessThanOrEqual(
        RATE_LIMIT_ROW_MS
      )
    }
  })
})
