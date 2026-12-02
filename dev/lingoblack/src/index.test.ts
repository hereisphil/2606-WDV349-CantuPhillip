import { describe, expect, it, vi } from "vitest"

import gate from "./index"

const USER = "beta"
const PASS = "a-long-random-staging-password"

/** A service binding that records what it was sent. */
function binding(body: string): Fetcher & { requests: Request[] } {
  const requests: Request[] = []
  return {
    requests,
    fetch: vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
      requests.push(new Request(input, init))
      return Promise.resolve(new Response(body))
    }),
    connect: vi.fn(),
  } as unknown as Fetcher & { requests: Request[] }
}

function stagingEnv(overrides: Partial<Env> = {}): Env & {
  API: ReturnType<typeof binding>
  ASSETS: ReturnType<typeof binding>
} {
  return {
    ENVIRONMENT: "staging",
    BASIC_AUTH_USER: USER,
    BASIC_AUTH_PASS: PASS,
    API: binding("api"),
    ASSETS: binding("assets"),
    ...overrides,
  } as Env & {
    API: ReturnType<typeof binding>
    ASSETS: ReturnType<typeof binding>
  }
}

function basic(user: string, pass: string): string {
  return `Basic ${btoa(`${user}:${pass}`)}`
}

function get(path: string, headers: Record<string, string> = {}): Request {
  return new Request(`https://lingoblack-staging.example.workers.dev${path}`, {
    headers,
  })
}

describe("the staging gate", () => {
  it("asks for the password before anything is served", async () => {
    const env = stagingEnv()

    const res = await gate.fetch(get("/"), env)

    expect(res.status).toBe(401)
    expect(res.headers.get("WWW-Authenticate")).toContain("Basic")
    expect(env.ASSETS.requests).toHaveLength(0)
  })

  it("serves the app with the right password", async () => {
    const env = stagingEnv()

    const res = await gate.fetch(
      get("/", { Authorization: basic(USER, PASS) }),
      env
    )

    expect(await res.text()).toBe("assets")
  })

  it("refuses a wrong password", async () => {
    const env = stagingEnv()

    const res = await gate.fetch(
      get("/api/health", { Authorization: basic(USER, "wrong") }),
      env
    )

    expect(res.status).toBe(401)
    expect(env.API.requests).toHaveLength(0)
  })

  it("forwards /api/* without the password, and with everything else", async () => {
    const env = stagingEnv()

    await gate.fetch(
      get("/api/auth/get-session", {
        Authorization: basic(USER, PASS),
        Cookie: "session=abc",
        Origin: "https://lingoblack-staging.example.workers.dev",
      }),
      env
    )

    const [forwarded] = env.API.requests
    expect(forwarded?.headers.get("Authorization")).toBeNull()
    expect(forwarded?.headers.get("Cookie")).toBe("session=abc")
    expect(forwarded?.headers.get("Origin")).toBe(
      "https://lingoblack-staging.example.workers.dev"
    )
    expect(new URL(forwarded?.url ?? "").pathname).toBe("/api/auth/get-session")
  })

  it("forwards a POST body to the API", async () => {
    const env = stagingEnv()

    await gate.fetch(
      new Request(
        "https://lingoblack-staging.example.workers.dev/api/reviews",
        {
          method: "POST",
          headers: { Authorization: basic(USER, PASS) },
          body: '{"reviews":[]}',
        }
      ),
      env
    )

    const [forwarded] = env.API.requests
    expect(forwarded?.method).toBe("POST")
    expect(await forwarded?.text()).toBe('{"reviews":[]}')
  })
})
