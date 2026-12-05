/**
 * The build-time flags behind `import.meta.env.PREVIEWS` and `DEV_TOOLS` (#113). Vite replaces the text
 * at each gate, so the bundler drops the branch. Shared by `vite.config.ts` and `vitest.config.ts`.
 */
export function buildFlags(command: "serve" | "build"): {
  /** CI's browser-test build: production code, previews kept for Playwright and axe. */
  auditBuild: boolean
  define: Record<string, string>
} {
  const auditBuild = process.env.VITE_A11Y_AUDIT === "1"
  return {
    auditBuild,
    define: {
      // `?preview=` snapshots and the pseudo-locale: the dev server and CI's browser-test build.
      "import.meta.env.PREVIEWS": JSON.stringify(
        command === "serve" || auditBuild
      ),
      // Floating developer tools. Off in the browser-test build, so axe only judges product UI.
      "import.meta.env.DEV_TOOLS": JSON.stringify(
        command === "serve" && !auditBuild
      ),
    },
  }
}
