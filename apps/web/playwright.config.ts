import {
  defineConfig,
  devices,
  type PlaywrightTestConfig,
} from "@playwright/test"

const port = 4173
const baseURL = `http://127.0.0.1:${port}`

/** `a11y` = *.a11y.spec.ts only; `e2e` = everything else; unset = full local suite. */
const suite = process.env.PLAYWRIGHT_SUITE

const suiteFilter: Pick<PlaywrightTestConfig, "testMatch" | "testIgnore"> =
  suite === "a11y"
    ? { testMatch: /.*\.a11y\.spec\.ts/ }
    : suite === "e2e"
      ? { testIgnore: /.*\.a11y\.spec\.ts/ }
      : {}

export default defineConfig({
  testDir: "./e2e",
  ...suiteFilter,
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  // A public repo's ubuntu-latest runner has 4 vCPUs. Shard jobs also use 4.
  workers: process.env.CI ? 4 : undefined,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL,
    trace: "on-first-retry",
    // Media stays quiet on the machine running the tests; e2e/api.ts silences speech.
    launchOptions: { args: ["--mute-audio"] },
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      // A phone width: the layout, the hero and the top bar change below 768 px.
      name: "phone-375",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 375, height: 812 },
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
  webServer: {
    // CI serves the audit build (`VITE_A11Y_AUDIT=1`). Locally, Vite keeps HMR.
    command: process.env.CI
      ? `bun run vite preview --host 127.0.0.1 --port ${port} --strictPort`
      : // Vite 8.4 refuses a second dev server per project; this one has its own port.
        `bun run vite --host 127.0.0.1 --port ${port} --strictPort --bypass-lock`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: {
      // Hide TanStack Router Devtools so axe only sees product UI (dev server).
      VITE_A11Y_AUDIT: "1",
    },
  },
})
