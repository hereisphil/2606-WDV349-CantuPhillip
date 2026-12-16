// Fails when a GitHub Actions job that can write could run package code (#183).
// A job with any `write` permission (or `write-all`) may not run a package
// manager (bun, bunx, npm, npx, pnpm, yarn), set one up, or check out the
// repository, whose scripts and hooks nobody has to run for it to be there.
// Such a job works through the API on files another job handed over, as
// dependency-update.yml's `publish` does. Every workflow names its permissions,
// so none depends on the repository's default.
// Run with `bun run check:workflows` in dev/lingoblack; CI runs it in verify.yml.
import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"

type Permissions = string | Record<string, string> | undefined

type Step = { name?: string; uses?: string; run?: string }

type Job = {
  name?: string
  permissions?: Permissions
  steps?: Step[]
  uses?: string
}

type Workflow = { permissions?: Permissions; jobs?: Record<string, Job> }

const directory =
  process.argv[2] ??
  join(import.meta.dir, "..", "..", "..", ".github", "workflows")

// A command word, not text: `bun` inside quotes or Markdown backticks (the PR
// body in dependency-update.yml) doesn't count, nor does old-style `cmd`
// substitution, which these workflows don't use.
const packageManager = /(^|[\s;&|($])(bun|bunx|npm|npx|pnpm|yarn)(\s|$)/m
const forbiddenActions = [
  "actions/checkout@",
  "oven-sh/setup-bun@",
  "actions/setup-node@",
]

function canWrite(permissions: Permissions): boolean {
  if (permissions === "write-all") return true
  if (typeof permissions === "string" || permissions === undefined) return false
  return Object.values(permissions).includes("write")
}

const problems: string[] = []
const files = readdirSync(directory).filter((file) => /\.ya?ml$/.test(file))

for (const file of files) {
  const path = join(directory, file)
  const shown = process.argv[2] ? path : `.github/workflows/${file}`
  const workflow = Bun.YAML.parse(readFileSync(path, "utf8")) as Workflow
  for (const [id, job] of Object.entries(workflow.jobs ?? {})) {
    const permissions = job.permissions ?? workflow.permissions
    if (permissions === undefined) {
      problems.push(
        `${shown}: job "${id}" names no permissions. Set them on the workflow or the job, so the repository's default can't widen them.`
      )
      continue
    }
    if (!canWrite(permissions)) continue
    if (job.uses) {
      problems.push(
        `${shown}: job "${id}" can write and calls another workflow (${job.uses}). Give it read-only permissions, or check that workflow by hand and list it here.`
      )
    }
    for (const step of job.steps ?? []) {
      const label = `${shown}: job "${id}", step "${step.name ?? step.uses ?? step.run?.split("\n")[0]}"`
      const action = forbiddenActions.find((prefix) =>
        step.uses?.startsWith(prefix)
      )
      if (action) {
        problems.push(
          `${label} can write and uses ${action.slice(0, -1)}. Do that in a job with read-only permissions and hand the result over as an artifact.`
        )
      }
      const command = step.run?.match(packageManager)?.[2]
      if (command) {
        problems.push(
          `${label} can write and runs ${command}. Run package code in a job with read-only permissions and hand the result over as an artifact.`
        )
      }
    }
  }
}

if (problems.length > 0) {
  for (const problem of problems) console.log(`::error::${problem}`)
  process.exit(1)
}
console.log(
  `${files.length} workflows checked: every job names its permissions, and no job that can write runs package code or checks out the repository.`
)
