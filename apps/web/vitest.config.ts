import path from "node:path"
import { fileURLToPath } from "node:url"
import { defineConfig } from "vitest/config"
import { buildFlags } from "./build-flags.ts"
import { courseStatsDefine } from "./course-stats.ts"

const root = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  // The dev server's flags, so a gated branch runs under test as it does in development.
  define: { ...buildFlags("serve").define, ...courseStatsDefine() },
  resolve: {
    alias: {
      "@": path.resolve(root, "./src"),
    },
  },
  test: {
    include: ["src/**/*.test.ts"],
  },
})
