import { apiErrorSchema } from "@workspace/schemas/api/error"
import {
  learnerSettingsSchema,
  type LearnerSettings,
} from "@workspace/schemas/api/settings"
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest"

import { learnerSettings, requestCounts } from "../db/schema"
import { learnerKey } from "../lib/rate-limit"
import { SETTINGS_LIMITS } from "./settings"
import {
  AUTHOR_ID,
  addUsers,
  startTestApi,
  VIEWER_ID,
  type TestApi,
} from "../db/test-d1"

const now = new Date("2026-12-03T15:00:00.000Z")

let api: TestApi

beforeAll(async () => {
  api = await startTestApi()
})

afterAll(async () => {
  await api.stop()
})

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ["Date"], now })
  await api.reset()
  await addUsers(api.db)
})

afterEach(() => {
  vi.useRealTimers()
})

async function get(as?: string | null): Promise<LearnerSettings> {
  const res = await api.request("/api/settings", {}, as)
  expect(res.status).toBe(200)
  return learnerSettingsSchema.parse(await res.json())
}

function put(body: unknown, as?: string | null): Promise<Response> {
  return api.request(
    "/api/settings",
    {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    },
    as
  )
}

describe("GET /api/settings", () => {
  it("answers the defaults for a learner who never saved any", async () => {
    expect(await get()).toEqual({
      newWordsPerDay: 10,
      autoPlay: true,
      classroomMode: false,
    })
    expect(await api.db.select().from(learnerSettings)).toEqual([])
  })

  it("answers what the learner saved", async () => {
    await api.db.insert(learnerSettings).values({
      userId: VIEWER_ID,
      newWordsPerDay: 15,
      autoPlay: false,
      classroomMode: false,
    })

    expect(await get()).toEqual({
      newWordsPerDay: 15,
      autoPlay: false,
      classroomMode: false,
    })
  })
})

describe("PUT /api/settings", () => {
  it("saves Classroom mode (#134)", async () => {
    await put({ newWordsPerDay: 10, autoPlay: true, classroomMode: true })

    expect(await get()).toEqual({
      newWordsPerDay: 10,
      autoPlay: true,
      classroomMode: true,
    })
  })

  it("saves every setting and answers them", async () => {
    const res = await put({
      newWordsPerDay: 5,
      autoPlay: false,
      classroomMode: false,
    })

    expect(res.status).toBe(200)
    expect(learnerSettingsSchema.parse(await res.json())).toEqual({
      newWordsPerDay: 5,
      autoPlay: false,
      classroomMode: false,
    })
    expect(await api.db.select().from(learnerSettings)).toEqual([
      {
        userId: VIEWER_ID,
        newWordsPerDay: 5,
        autoPlay: false,
        classroomMode: false,
        updatedAt: now,
      },
    ])
  })

  it("replaces what was saved before, in one row", async () => {
    await put({ newWordsPerDay: 5, autoPlay: false, classroomMode: false })
    vi.setSystemTime(now.getTime() + 60_000)
    await put({ newWordsPerDay: 20, autoPlay: true, classroomMode: false })

    expect(await get()).toEqual({
      newWordsPerDay: 20,
      autoPlay: true,
      classroomMode: false,
    })
    const rows = await api.db.select().from(learnerSettings)
    expect(rows).toHaveLength(1)
    expect(rows[0]?.updatedAt).toEqual(new Date(now.getTime() + 60_000))
  })

  it("saves for the viewer only", async () => {
    await put({ newWordsPerDay: 20, autoPlay: false, classroomMode: false })

    expect(await get(AUTHOR_ID)).toEqual({
      newWordsPerDay: 10,
      autoPlay: true,
      classroomMode: false,
    })
  })

  it.each([
    [
      "a number the page does not offer",
      { newWordsPerDay: 12, autoPlay: true, classroomMode: false },
    ],
    [
      "more than the page offers",
      { newWordsPerDay: 50, autoPlay: true, classroomMode: false },
    ],
    ["zero", { newWordsPerDay: 0, autoPlay: true, classroomMode: false }],
    [
      "a number as text",
      { newWordsPerDay: "10", autoPlay: true, classroomMode: false },
    ],
    [
      "autoPlay that is not true or false",
      { newWordsPerDay: 10, autoPlay: 1, classroomMode: false },
    ],
    [
      "Classroom mode that is not true or false",
      { newWordsPerDay: 10, autoPlay: true, classroomMode: "on" },
    ],
    ["one setting alone", { newWordsPerDay: 10 }],
    // A tab still open from before Classroom mode (#134) gets a clear failure, never a silent reset.
    [
      "the settings from before Classroom mode",
      { newWordsPerDay: 10, autoPlay: true },
    ],
    [
      "a setting the API does not know",
      {
        newWordsPerDay: 10,
        autoPlay: true,
        classroomMode: false,
        userId: AUTHOR_ID,
      },
    ],
    ["no body", undefined],
  ])("refuses %s and saves nothing", async (_, body) => {
    const res = await put(body)

    expect(res.status).toBe(400)
    expect(apiErrorSchema.parse(await res.json()).error.code).toBe(
      "INVALID_REQUEST"
    )
    expect(await api.db.select().from(learnerSettings)).toEqual([])
  })

  it("answers UNAUTHORIZED without a session", async () => {
    const res = await put(
      { newWordsPerDay: 5, autoPlay: true, classroomMode: false },
      null
    )

    expect(res.status).toBe(401)
    expect(await api.db.select().from(learnerSettings)).toEqual([])
  })
})

describe("the per-learner limit", () => {
  it("answers RATE_LIMITED once a minute's saves are spent, and saves nothing", async () => {
    const { max, windowSeconds } = SETTINGS_LIMITS.perLearner
    // A minute's saves already sent, as if the learner tapped every choice.
    await api.db.insert(requestCounts).values({
      key: learnerKey("settings", VIEWER_ID),
      count: max,
      windowStart: Date.now(),
    })

    const refused = await put({
      newWordsPerDay: 20,
      autoPlay: true,
      classroomMode: false,
    })

    expect(refused.status).toBe(429)
    expect(apiErrorSchema.parse(await refused.json()).error.code).toBe(
      "RATE_LIMITED"
    )
    expect(Number(refused.headers.get("Retry-After"))).toBeLessThanOrEqual(
      windowSeconds
    )
    expect(await api.db.select().from(learnerSettings)).toEqual([])

    vi.setSystemTime(now.getTime() + windowSeconds * 1000)
    expect(
      (await put({ newWordsPerDay: 20, autoPlay: true, classroomMode: false }))
        .status
    ).toBe(200)
  })
})
