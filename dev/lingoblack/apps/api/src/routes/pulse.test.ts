import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest"

import { app } from "../app"
import { startTestApi, TEST_ORIGIN, type TestApi } from "../db/test-d1"
import { preparePulseUpstream, PULSE_BODY_LIMIT } from "./pulse"

let api: TestApi

beforeAll(async () => {
  api = await startTestApi()
})

afterAll(async () => {
  await api.stop()
})

beforeEach(async () => {
  await api.reset()
})

describe("preparePulseUpstream", () => {
  it("strips Cookie and Authorization, and passes the visitor IP", () => {
    const request = new Request("https://lingoblack.com/api/pulse/e/", {
      method: "POST",
      headers: {
        Cookie: "better-auth.session=secret",
        Authorization: "Bearer not-a-posthog-key",
        "CF-Connecting-IP": "203.0.113.9",
        "Content-Type": "application/json",
      },
      body: "{}",
    })

    const prepared = preparePulseUpstream(
      request,
      "/e/",
      new TextEncoder().encode("{}").buffer as ArrayBuffer
    )
    expect("error" in prepared).toBe(false)
    if ("error" in prepared) return

    expect(prepared.url).toBe("https://eu.i.posthog.com/e/")
    expect(prepared.headers.get("Cookie")).toBeNull()
    expect(prepared.headers.get("Authorization")).toBeNull()
    expect(prepared.headers.get("X-Forwarded-For")).toBe("203.0.113.9")
    expect(prepared.headers.get("Content-Type")).toBe("application/json")
  })

  it("sends static assets to the EU asset host", () => {
    const request = new Request(
      "https://lingoblack.com/api/pulse/static/array.js",
      { method: "GET" }
    )
    const prepared = preparePulseUpstream(request, "/static/array.js", null)
    expect("error" in prepared).toBe(false)
    if ("error" in prepared) return
    expect(prepared.url).toBe("https://eu-assets.i.posthog.com/static/array.js")
  })

  it("refuses an unknown path", () => {
    const request = new Request("https://lingoblack.com/api/pulse/admin", {
      method: "GET",
    })
    expect(preparePulseUpstream(request, "/admin", null)).toEqual({
      status: 404,
      error: "NOT_FOUND",
    })
  })

  it("refuses an oversized body", () => {
    const request = new Request("https://lingoblack.com/api/pulse/e/", {
      method: "POST",
    })
    const body = new ArrayBuffer(PULSE_BODY_LIMIT + 1)
    expect(preparePulseUpstream(request, "/e/", body)).toEqual({
      status: 413,
      error: "PAYLOAD_TOO_LARGE",
    })
  })
})

describe("POST /api/pulse", () => {
  it("refuses a write with no Origin (requireSameOrigin)", async () => {
    // Straight to the app: the test helper adds an Origin to every write.
    const res = await app.request(
      "/api/pulse/e/",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      },
      api.env
    )
    expect(res.status).toBe(403)
    expect(await res.json()).toEqual({ error: { code: "FORBIDDEN" } })
  })

  it("refuses a write from another site", async () => {
    const res = await api.request(
      "/api/pulse/e/",
      {
        method: "POST",
        headers: {
          Origin: "https://evil.example",
          "Content-Type": "application/json",
        },
        body: "{}",
      },
      null
    )
    expect(res.status).toBe(403)
    expect(await res.json()).toEqual({ error: { code: "FORBIDDEN" } })
  })

  it("refuses an unknown path without calling PostHog", async () => {
    const res = await api.request(
      "/api/pulse/not-a-sdk-path",
      { method: "GET" },
      null
    )
    expect(res.status).toBe(404)
    expect(await res.json()).toEqual({ error: { code: "NOT_FOUND" } })
  })

  it("accepts a same-origin write to an SDK path shape", async () => {
    // Do not hit the real PostHog host in CI: only check we get past the gates.
    const prepared = preparePulseUpstream(
      new Request(`${TEST_ORIGIN}/api/pulse/e/`, {
        method: "POST",
        headers: {
          Origin: TEST_ORIGIN,
          "Content-Type": "text/plain",
          Cookie: "better-auth.session=secret",
        },
        body: "{}",
      }),
      "/e/",
      new TextEncoder().encode("{}").buffer as ArrayBuffer
    )
    expect("error" in prepared).toBe(false)
    if ("error" in prepared) return
    expect(prepared.headers.get("Cookie")).toBeNull()
  })
})
