/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** `?preview=` snapshots and the pseudo-locale exist in this build (`vite.config.ts`). */
  readonly PREVIEWS?: boolean
  /** Floating developer tools show (`vite.config.ts`). */
  readonly DEV_TOOLS?: boolean
}
