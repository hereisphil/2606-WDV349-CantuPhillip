/// <reference types="node" />
/* eslint-disable no-console -- a command-line tool: the terminal is its output */
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { courseFileSchema } from "@workspace/schemas/content/course-file"

import {
  importChecks,
  importStatements,
  planImport,
  type CheckRow,
} from "../import/course-import"
import { fail, targets, wrangler, type Target } from "./d1"

/**
 * `bun run db:import-course <file> [--target local|staging|production] [--yes]
 * [--remove-missing]`. See apps/api/README.md, "Importing a course".
 */

const usage = `Usage: bun run db:import-course <course.json> [--target local|staging|production] [--yes] [--remove-missing]

  --target          Where to import: local (the default), staging or production.
  --yes             Needed to change staging or production. Without it, you see what would change.
  --remove-missing  Delete words the file no longer has, and everyone's progress on them.`

function parseArgs(argv: readonly string[]): {
  file: string
  target: Target
  yes: boolean
  removeMissing: boolean
} {
  const files = argv.filter((arg) => !arg.startsWith("--"))
  const flags = argv.filter((arg) => arg.startsWith("--"))
  let target: string = "local"
  const targetIndex = argv.indexOf("--target")
  if (targetIndex !== -1) target = argv[targetIndex + 1] ?? ""
  const file = files.filter((arg) => arg !== target)[0]

  if (argv.includes("--help") || file === undefined) fail(usage)
  if (!(target in targets)) fail(`Unknown target "${target}".\n\n${usage}`)
  const known = ["--target", "--yes", "--remove-missing", "--help"]
  const unknown = flags.filter((flag) => !known.includes(flag))
  if (unknown.length > 0)
    fail(`Unknown option ${unknown.join(", ")}.\n\n${usage}`)

  return {
    file,
    target: target as Target,
    yes: argv.includes("--yes"),
    removeMissing: argv.includes("--remove-missing"),
  }
}

const options = parseArgs(process.argv.slice(2))

// 1. Read and check the file.
let raw: unknown
try {
  raw = JSON.parse(readFileSync(resolve(options.file), "utf8"))
} catch (error) {
  fail(`Couldn't read ${options.file} as JSON: ${String(error)}`)
}
const parsed = courseFileSchema.safeParse(raw)
if (!parsed.success) {
  const problems = parsed.error.issues
    .map((issue) => `  ${issue.path.join(".") || "(file)"}: ${issue.message}`)
    .join("\n")
  fail(
    `${options.file} isn't a valid course file:\n${problems}\n\nFormat: dev/lingoblack/docs/course-files.md`
  )
}
const file = parsed.data

// 2. Ask the database what the import would change.
const answer = wrangler(options.target, [
  "--json",
  "--command",
  importChecks(file).join(";\n"),
])
const rows = (JSON.parse(answer) as { results: CheckRow[] }[]).flatMap(
  (result) => result.results
)
const plan = planImport(file, rows)

if (plan.authorEmailHeldBy.length > 0) {
  fail(
    [
      "Another account holds the starter author's email, so the import can't add Klopo:",
      ...plan.authorEmailHeldBy.map((id) => `  user ${id}`),
      "",
      "Sign-up refuses reserved domains now, so this account predates that (#184).",
      "Delete it, then run the import again.",
    ].join("\n")
  )
}
if (plan.takenCardIds.length > 0 || plan.takenMnemonicIds.length > 0) {
  fail(
    [
      "These ids already belong to another course or a learner. Rename them in the file:",
      ...plan.takenCardIds.map((id) => `  card ${id}`),
      ...plan.takenMnemonicIds.map((id) => `  mnemonic ${id}`),
    ].join("\n")
  )
}
if (plan.removedCards.length > 0 && !options.removeMissing) {
  fail(
    [
      `The file no longer has ${String(plan.removedCards.length)} word(s) this course has now:`,
      ...plan.removedCards.map((id) => `  ${id}`),
      "",
      "Importing would delete them and every learner's progress on them.",
      "Put them back in the file, or run again with --remove-missing.",
    ].join("\n")
  )
}

const mnemonicCount = file.cards.reduce(
  (sum, card) => sum + (card.mnemonics?.length ?? 0),
  0
)
console.log(
  [
    "",
    `Course:   ${file.course.title} (${file.course.courseId})`,
    `Target:   ${options.target}`,
    `Words:    ${String(file.cards.length)}, with ${String(mnemonicCount)} starter mnemonic(s)`,
    `Catalog:  ${file.course.published ? "published" : "hidden draft"}`,
    plan.removedCards.length > 0
      ? `Removing: ${String(plan.removedCards.length)} word(s), and their progress`
      : "Removing: nothing",
    "",
  ].join("\n")
)

if (options.target !== "local" && !options.yes) {
  fail(
    `Nothing changed. Run again with --yes to import into ${options.target}.`
  )
}

// 3. Import, as one SQL file.
const statements = importStatements(file, {
  now: new Date(),
  removeMissing: options.removeMissing,
})
const dir = mkdtempSync(join(tmpdir(), "lingoblack-import-"))
// A fixed name: nothing from the file reaches a path (#185).
const sqlPath = join(dir, "import.sql")
try {
  writeFileSync(sqlPath, `${statements.join(";\n")};\n`)
  wrangler(options.target, ["--yes", "--file", sqlPath])
} finally {
  rmSync(dir, { recursive: true, force: true })
}
console.log(`\nImported ${file.course.title} into ${options.target}.\n`)
