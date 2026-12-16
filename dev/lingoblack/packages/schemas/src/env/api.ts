import { z } from "zod"

/** A developer's own machine: the one place plain `http` is allowed. */
export const LOCAL_HOSTS: ReadonlySet<string> = new Set([
  "localhost",
  "127.0.0.1",
])

/** `https` everywhere but a developer's own machine, so cookies are `Secure`. */
function isSecureOrLocal(value: string): boolean {
  // Zod runs this even when `z.url()` has already refused the value.
  if (!URL.canParse(value)) return false
  const { protocol, hostname } = new URL(value)
  return protocol === "https:" || LOCAL_HOSTS.has(hostname)
}

/** How `apps/api/.dev.vars.example` starts its secret, which is long enough to pass `min(32)`. */
const PLACEHOLDER_PREFIX = "replace-me"

/**
 * What `apps/api` needs besides its bindings. A missing or weak value fails
 * loudly on the first request that signs anyone in (docs/security.md).
 */
export const apiEnvSchema = z
  .object({
    /** Signs session cookies. `wrangler secret put`, or `.dev.vars` locally. */
    BETTER_AUTH_SECRET: z
      .string()
      .min(32)
      .refine(
        (secret) => !secret.startsWith(PLACEHOLDER_PREFIX),
        "Replace the .dev.vars.example placeholder: openssl rand -base64 32"
      ),
    /** The origin learners see, with no path: sign-in trusts only this origin. */
    BETTER_AUTH_URL: z.url().refine(isSecureOrLocal),
    /**
     * `on`: sign-up needs a confirmed email, and passwords can be reset (#175).
     * Off unless set, since Workers Free mails only the owner's verified addresses.
     */
    ACCOUNT_EMAILS: z.enum(["on", "off"]).default("off"),
    /**
     * Google sign-in (#107), on only where both are set. Both are secrets, set
     * at once with `wrangler secret bulk`, so no deploy ever has just one.
     */
    GOOGLE_CLIENT_ID: z
      .string()
      .regex(/^[\w-]+\.apps\.googleusercontent\.com$/)
      .optional(),
    GOOGLE_CLIENT_SECRET: z.string().min(16).optional(),
  })
  .refine(
    (env) =>
      (env.GOOGLE_CLIENT_ID === undefined) ===
      (env.GOOGLE_CLIENT_SECRET === undefined),
    "Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET together, or neither"
  )

export type ApiEnv = z.infer<typeof apiEnvSchema>

export function parseApiEnv(env: unknown): ApiEnv {
  return apiEnvSchema.parse(env)
}
