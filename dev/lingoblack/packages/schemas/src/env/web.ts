import { z } from "zod"

/** Vite `import.meta.env` shape relied on in the web app. */
export const webEnvSchema = z.object({
  MODE: z.enum(["development", "production", "test"]),
  DEV: z.boolean(),
  PROD: z.boolean(),
  /**
   * PostHog project key for production analytics (#211). Absent locally,
   * in CI and on staging, so `posthog-js` never loads there.
   */
  VITE_POSTHOG_KEY: z.string().min(1).optional(),
})

export type WebEnv = z.infer<typeof webEnvSchema>

export function parseWebEnv(env: unknown): WebEnv {
  return webEnvSchema.parse(env)
}
