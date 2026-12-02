import { describe, expect, it, vi } from "vitest"

import wranglerConfig from "../wrangler.jsonc?raw"
import gate from "./index"
import { SECURITY_HEADERS } from "./security-headers"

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

describe("which environments skip the password", () => {
  it("serves production with no password", async () => {
    const env = stagingEnv({ ENVIRONMENT: "production" })

    const res = await gate.fetch(get("/api/health"), env)

    expect(await res.text()).toBe("api")
  })

  it.each([
    ["missing", undefined],
    ["empty", ""],
    ["mistyped", "Production"],
    ["another name", "prod"],
  ])("asks for the password when ENVIRONMENT is %s", async (_label, value) => {
    const env = stagingEnv({ ENVIRONMENT: value } as unknown as Partial<Env>)

    const res = await gate.fetch(get("/api/health"), env)

    expect(res.status).toBe(401)
    expect(env.API.requests).toHaveLength(0)
  })

  it("stays closed when the password is under 24 characters, even typed right", async () => {
    const short = "x".repeat(23)
    const env = stagingEnv({ BASIC_AUTH_PASS: short })

    const res = await gate.fetch(
      get("/", { Authorization: basic(USER, short) }),
      env
    )

    expect(res.status).toBe(401)
    expect(await res.text()).toBe("Staging access is not configured.")
    expect(env.ASSETS.requests).toHaveLength(0)
  })

  it("opens with a password of 24 characters", async () => {
    const env = stagingEnv({ BASIC_AUTH_PASS: "x".repeat(24) })

    const res = await gate.fetch(
      get("/", { Authorization: basic(USER, "x".repeat(24)) }),
      env
    )

    expect(res.status).toBe(200)
  })

  it("stays closed when the password secrets are missing", async () => {
    const env = stagingEnv({
      BASIC_AUTH_USER: undefined,
      BASIC_AUTH_PASS: undefined,
    } as unknown as Partial<Env>)

    const res = await gate.fetch(
      get("/", { Authorization: basic("", "") }),
      env
    )

    expect(res.status).toBe(401)
    expect(await res.text()).toBe("Staging access is not configured.")
    expect(env.ASSETS.requests).toHaveLength(0)
  })
})

describe("the security headers", () => {
  function expectSecured(res: Response): void {
    for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
      expect(res.headers.get(name), name).toBe(value)
    }
  }

  it("go on the staging gate's 401", async () => {
    const res = await gate.fetch(get("/"), stagingEnv())

    expect(res.status).toBe(401)
    expect(res.headers.get("WWW-Authenticate")).toContain("Basic")
    expectSecured(res)
  })

  it("go on the 401 when staging's password isn't set", async () => {
    const env = stagingEnv({
      BASIC_AUTH_PASS: undefined,
    } as unknown as Partial<Env>)

    const res = await gate.fetch(get("/"), env)

    expect(res.status).toBe(401)
    expectSecured(res)
  })

  it("go on the 503 from a gate with no API", async () => {
    const env = stagingEnv({
      ENVIRONMENT: "production",
      API: undefined,
    } as unknown as Partial<Env>)

    const res = await gate.fetch(get("/api/health"), env)

    expect(res.status).toBe(503)
    expectSecured(res)
  })

  it("reach production's pages and files: its Worker runs for every path", () => {
    // Full-line comments only, so dropping them leaves plain JSON.
    const config = JSON.parse(wranglerConfig.replace(/^\s*\/\/.*$/gm, "")) as {
      assets: { run_worker_first: unknown }
      env: { staging: { assets: { run_worker_first: unknown } } }
    }

    expect(config.assets.run_worker_first).toBe(true)
    expect(config.env.staging.assets.run_worker_first).toBe(true)
  })
})
