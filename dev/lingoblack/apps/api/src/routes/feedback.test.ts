import { apiErrorSchema } from "@workspace/schemas/api/error"
import {
  MAX_FEEDBACK_LENGTH,
  submitFeedbackResponseSchema,
  type SubmitFeedbackRequest,
} from "@workspace/schemas/api/feedback"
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

import { feedback, requestCounts } from "../db/schema"
import { addUsers, startTestApi, VIEWER_ID, type TestApi } from "../db/test-d1"
import { learnerKey } from "../lib/rate-limit"
import { FEEDBACK_BUDGET, FEEDBACK_LIMITS } from "./feedback"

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

function post(body: unknown, as?: string | null): Promise<Response> {
  return api.request(
    "/api/feedback",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    },
    as
  )
}

const note: SubmitFeedbackRequest = {
  message: "This story makes no sense.",
  page: "/dashboard",
}

async function errorCode(res: Response): Promise<string> {
  return apiErrorSchema.parse(await res.json()).error.code
}

describe("POST /api/feedback", () => {
  it("saves a note from the dashboard with who sent it", async () => {
    const res = await post(note)

    expect(res.status).toBe(201)
    const { id } = submitFeedbackResponseSchema.parse(await res.json())
    expect(await api.db.select().from(feedback)).toEqual([
      {
        id,
        userId: VIEWER_ID,
        message: "This story makes no sense.",
        mood: null,
        page: "/dashboard",
        courseId: null,
        cardId: null,
        createdAt: now,
      },
    ])
  })

  it("keeps the course and the word on screen in a session", async () => {
    await post({
      message: "Why did that count as wrong?",
      mood: "unhappy",
      page: "/study/spanish-starter",
      courseId: "spanish-starter",
      cardId: "es-gato",
    })

    const [row] = await api.db.select().from(feedback)
    expect(row).toMatchObject({
      mood: "unhappy",
      page: "/study/spanish-starter",
      courseId: "spanish-starter",
      cardId: "es-gato",
    })
  })

  it("trims the message", async () => {
    await post({ ...note, message: "  Love it  \n" })

    const [row] = await api.db.select().from(feedback)
    expect(row?.message).toBe("Love it")
  })

  it.each([
    ["an empty message", { ...note, message: "   " }],
    [
      "a message over the limit",
      { ...note, message: "x".repeat(MAX_FEEDBACK_LENGTH + 1) },
    ],
    ["a mood the app does not offer", { ...note, mood: "angry" }],
    ["a page that is not a path", { ...note, page: "https://example.com" }],
    ["a card id that is not an id", { ...note, cardId: "../users" }],
  ])("refuses %s and saves nothing", async (_, body) => {
    const res = await post(body)

    expect(res.status).toBe(400)
    expect(await errorCode(res)).toBe("INVALID_REQUEST")
    expect(await api.db.select().from(feedback)).toEqual([])
  })

  it("never takes the sender from the body", async () => {
    await post({ ...note, userId: "someone-else" })

    const [row] = await api.db.select().from(feedback)
    expect(row?.userId).toBe(VIEWER_ID)
  })

  it("answers UNAUTHORIZED without a session", async () => {
    const res = await post(note, null)

    expect(res.status).toBe(401)
    expect(await api.db.select().from(feedback)).toEqual([])
  })

  it("allows a few notes a minute, then answers RATE_LIMITED", async () => {
    const { max, windowSeconds } = FEEDBACK_LIMITS.perLearner
    for (let sent = 0; sent < max; sent += 1) {
      expect((await post(note)).status).toBe(201)
    }

    const refused = await post(note)

    expect(refused.status).toBe(429)
    expect(Number(refused.headers.get("Retry-After"))).toBeLessThanOrEqual(
      windowSeconds
    )
    expect(await api.db.select().from(feedback)).toHaveLength(max)
  })

  describe("the daily cap", () => {
    async function spend(count: number): Promise<void> {
      await api.db.insert(requestCounts).values({
        key: learnerKey("feedback-daily", VIEWER_ID),
        count,
        windowStart: now.getTime(),
      })
    }

    it("saves the note that uses the last place, then refuses", async () => {
      await spend(FEEDBACK_BUDGET.max - 1)

      expect((await post(note)).status).toBe(201)
      const refused = await post(note)

      expect(refused.status).toBe(429)
      expect(refused.headers.get("Retry-After")).toBe(
        String(FEEDBACK_BUDGET.windowSeconds)
      )
      expect(await errorCode(refused)).toBe("RATE_LIMITED")
      expect(await api.db.select().from(feedback)).toHaveLength(1)
    })

    it("charges nothing for a note the schema refuses", async () => {
      await spend(FEEDBACK_BUDGET.max - 1)

      expect((await post({ ...note, message: "" })).status).toBe(400)
      expect((await post(note)).status).toBe(201)
    })

    it("opens again a day later", async () => {
      await spend(FEEDBACK_BUDGET.max)
      vi.setSystemTime(now.getTime() + FEEDBACK_BUDGET.windowSeconds * 1000)

      expect((await post(note)).status).toBe(201)
    })
  })
})
