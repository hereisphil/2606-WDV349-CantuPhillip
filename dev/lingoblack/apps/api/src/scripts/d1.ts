/// <reference types="node" />
import { spawnSync } from "node:child_process"
import { join, resolve } from "node:path"
import { unstable_readConfig } from "wrangler"

/** What the `db:*` scripts share: which database, and how to reach it. */

const apiDir = resolve(import.meta.dirname, "../..")

/** Each target's database, as `wrangler d1 execute` names it. */
const targets = {
  local: ["lingoblack", "--local"],
  staging: ["lingoblack-staging", "--env", "staging", "--remote"],
  production: ["lingoblack-production", "--env", "production", "--remote"],
} as const
export type Target = keyof typeof targets

export function fail(message: string): never {
  console.error(`\n${message}\n`)
  process.exit(1)
}

/** Stops on any `--option` the script does not take. */
export function refuseUnknownFlags(
  argv: readonly string[],
  known: readonly string[],
  usage: string
): void {
  const unknown = argv.filter(
    (arg) => arg.startsWith("--") && !known.includes(arg)
  )
  if (unknown.length > 0)
    fail(`Unknown option ${unknown.join(", ")}.\n\n${usage}`)
}

/** The value after `--target`, checked against `allowed`; `local` when absent. */
export function targetArg<T extends Target>(
  argv: readonly string[],
  allowed: readonly T[],
  usage: string
): T {
  const index = argv.indexOf("--target")
  const target = index === -1 ? "local" : (argv[index + 1] ?? "")
  if (!(allowed as readonly string[]).includes(target)) {
    fail(`Unknown target "${target}".\n\n${usage}`)
  }
  return target as T
}

export function wrangler(target: Target, args: readonly string[]): string {
  const result = spawnSync(
    "bun",
    ["run", "wrangler", "d1", "execute", ...targets[target], ...args],
    // Captured, and shown only when it fails: a success prints one line per statement.
    { cwd: apiDir, encoding: "utf8", stdio: "pipe" }
  )
  if (result.status !== 0) {
    fail(`wrangler failed:\n${result.stderr}${result.stdout}`)
  }
  return result.stdout
}

/** Runs read-only SQL and returns its rows, every statement's together. */
export function query<Row>(target: Target, sql: string): Row[] {
  const answer = wrangler(target, ["--json", "--command", sql])
  return (JSON.parse(answer) as { results: Row[] }[]).flatMap(
    (result) => result.results
  )
}

/** The origin learners see for a target: its `BETTER_AUTH_URL` in wrangler.jsonc. */
export function appOrigin(target: Target): string {
  const config = unstable_readConfig({
    config: join(apiDir, "wrangler.jsonc"),
    env: target === "local" ? undefined : target,
  })
  const origin = config.vars.BETTER_AUTH_URL
  if (typeof origin !== "string") fail(`No BETTER_AUTH_URL for ${target}.`)
  return origin
}
