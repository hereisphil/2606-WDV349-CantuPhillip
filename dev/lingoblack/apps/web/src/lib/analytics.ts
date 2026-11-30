/**
 * Cookieless PostHog (#211). The only file that imports `posthog-js`.
 * Plan: `docs/analytics.md`.
 */

import type { CaptureResult, PostHog } from "posthog-js"

import { scrubCapturedUrl } from "@/lib/scrub-url"

export { scrubCapturedUrl }

/** Where a marketing CTA was clicked. Matches the Events table in the plan. */
export type CtaLocation = "hero" | "nav" | "footer" | "catalog" | "course"

/**
 * Named events LingoBlack sends. Pageviews are `$pageview` from PostHog's
 * History API capture; they are not listed here.
 */
export type AnalyticsEvent =
  | { name: "cta_clicked"; properties: { location: CtaLocation } }
  | { name: "invite_link_opened"; properties?: undefined }
  | { name: "signup_completed"; properties: { course_id: string } }
  | { name: "course_added"; properties: { course_id: string } }
  | { name: "session_started"; properties: { course_id: string } }
  | {
      name: "session_completed"
      properties: { course_id: string; cards_reviewed: number }
    }

type QueuedEvent = AnalyticsEvent

let client: PostHog | null = null
let loadStarted = false
const queue: QueuedEvent[] = []

function projectKey(): string | undefined {
  const value = import.meta.env.VITE_POSTHOG_KEY
  return typeof value === "string" && value.length > 0 ? value : undefined
}

function scrubEvent(event: CaptureResult): CaptureResult | null {
  const properties = event.properties
  if (!properties) return event

  for (const key of ["$current_url", "$referrer"] as const) {
    const value = properties[key]
    if (typeof value === "string") {
      properties[key] = scrubCapturedUrl(value)
    }
  }

  if (typeof properties.$pathname === "string") {
    // Path only; search params never belong on a pathname field.
    properties.$pathname = properties.$pathname.split("?")[0]
  }

  return event
}

function flushQueue(posthog: PostHog): void {
  while (queue.length > 0) {
    const next = queue.shift()
    if (!next) break
    posthog.capture(next.name, next.properties)
  }
}

async function loadSdk(): Promise<void> {
  const key = projectKey()
  if (!key || client || loadStarted) return
  loadStarted = true

  try {
    const { default: posthog } = await import("posthog-js")
    // defaults 2026-08-30 → capture_pageview "history_change": pathname
    // changes only, so ?invite= / ?preview= / utm-only updates are not views.
    posthog.init(key, {
      api_host: "/api/pulse",
      ui_host: "https://eu.posthog.com",
      defaults: "2026-08-30",
      cookieless_mode: "always",
      person_profiles: "never",
      autocapture: false,
      capture_heatmaps: false,
      disable_session_recording: true,
      disable_surveys: true,
      before_send: scrubEvent,
    })
    client = posthog
    flushQueue(posthog)
  } catch {
    loadStarted = false
  }
}

/**
 * Starts the SDK after first paint when a project key is present. Without a
 * key this is a no-op and `posthog-js` is never downloaded.
 */
export function startAnalytics(): void {
  try {
    if (!projectKey()) return
    const schedule =
      typeof requestIdleCallback === "function"
        ? requestIdleCallback
        : (cb: () => void) => window.setTimeout(cb, 0)
    schedule(() => {
      void loadSdk()
    })
  } catch {
    // Analytics never breaks the app.
  }
}

/** Sends one named event. Safe with no key, before the SDK loads, or on failure. */
export function track(event: AnalyticsEvent): void {
  try {
    if (!projectKey()) return
    if (client) {
      client.capture(event.name, event.properties)
      return
    }
    queue.push(event)
    void loadSdk()
  } catch {
    // Analytics never breaks the app.
  }
}
