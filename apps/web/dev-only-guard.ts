import { readFileSync } from "node:fs"
import type { Plugin } from "vite"

/** Modules that exist for development only: `?preview=` fixtures and switchers, and the router devtools. */
const DEV_ONLY =
  /(?:-previews\.ts|PreviewSwitcher\.tsx|dev-previews-menu\.tsx|study-fixture\.ts|@tanstack\/(?:react-)?router-devtools)/

// Long enough to be distinctive, so a short word shared with real code isn't a leak.
const LITERAL = /"((?:[^"\\\n]){12,})"/g

function source(id: string): string {
  try {
    return readFileSync(id.split("?")[0] ?? id, "utf8")
  } catch {
    return ""
  }
}

/**
 * Fails a production build if a #113-guarded module left code in the bundle.
 * Skipped for a build that keeps previews on purpose (`buildFlags` in `build-flags.ts`).
 */
export function devOnlyGuard({
  previewsKept,
}: {
  previewsKept: boolean
}): Plugin {
  return {
    name: "lingoblack:dev-only-guard",
    apply: "build",
    generateBundle(_options, bundle) {
      if (previewsKept) return

      const chunks = Object.values(bundle).filter(
        (file) => file.type === "chunk"
      )
      const shipped = chunks.flatMap((chunk) => Object.keys(chunk.modules))
      const shared = (literal: string): boolean =>
        shipped.some((id) => !DEV_ONLY.test(id) && source(id).includes(literal))

      const leaks = chunks.flatMap((chunk) =>
        Object.keys(chunk.modules)
          .filter((id) => DEV_ONLY.test(id))
          .flatMap((id) => {
            const name = id.replace(/^.*\/(?:src|node_modules)\//, "")
            if (id.includes("router-devtools"))
              return [`${chunk.fileName}: ${name}`]
            return [...source(id).matchAll(LITERAL)]
              .map((match) => match[1] ?? "")
              .filter((text) => chunk.code.includes(text) && !shared(text))
              .map((text) => `${chunk.fileName}: "${text}" from ${name}`)
          })
      )

      if (leaks.length > 0) {
        this.error(
          `Dev-only code reached the production bundle:\n  ${leaks.join("\n  ")}`
        )
      }
    },
  }
}
