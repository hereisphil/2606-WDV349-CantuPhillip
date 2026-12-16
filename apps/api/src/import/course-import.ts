import { BRAND } from "@workspace/schemas/brand"
import type { CourseFile } from "@workspace/schemas/content/course-file"

/**
 * Turns a course file into SQL for `wrangler d1 execute` (#174). Pure, so the
 * tests run it on SQLite. How it works: apps/api/README.md, "Importing a course".
 */

/** Klopo, the author every starter mnemonic is credited to. Can't sign in. */
const STARTER_AUTHOR = {
  id: "usr_klopo",
  name: BRAND.mascotShort,
  // `.invalid` can never be a real address (RFC 2606), so no one can claim it.
  email: "authors@lingoblack.invalid",
} as const

/** A SQL string literal. Quotes are doubled; no other character is special. */
function text(value: string): string {
  return `'${value.replaceAll("'", "''")}'`
}

function textOrNull(value: string | undefined): string {
  return value === undefined ? "NULL" : text(value)
}

/** For a stored value a re-import never changes: the row's id, what its `WHERE` checks, and learners' votes. */
const KEPT = null

/** A column's name, its SQL value, and what a re-import sets when that is not the file's value. */
type Column = readonly [
  name: string,
  value: string,
  again?: string | typeof KEPT,
]

/**
 * An insert that updates the row on a second import, from one column list, so no column the
 * insert writes can be left out of the update. `where` says which stored rows may change.
 */
function upsert(
  table: string,
  columns: readonly Column[],
  where?: string
): string {
  const names = columns.map(([name]) => name)
  const values = columns.map(([, value]) => value)
  const updates = columns.flatMap(([name, , again]) =>
    again === KEPT ? [] : [`  ${name} = ${again ?? `excluded.${name}`}`]
  )
  return `INSERT INTO ${table} (${names.join(", ")})
VALUES (${values.join(", ")})
ON CONFLICT (id) DO UPDATE SET
${updates.join(",\n")}${where === undefined ? "" : `\nWHERE ${where}`}`
}

/** Ids per statement in a check, so no statement nears D1's 100 KB limit. */
const IDS_PER_CHECK = 1_000

function inGroups(ids: readonly string[]): string[] {
  const groups: string[] = []
  for (let start = 0; start < ids.length; start += IDS_PER_CHECK) {
    groups.push(
      ids
        .slice(start, start + IDS_PER_CHECK)
        .map(text)
        .join(", ")
    )
  }
  return groups
}

function mnemonicIds(file: CourseFile): string[] {
  return file.cards.flatMap((card) =>
    (card.mnemonics ?? []).map((mnemonic) => mnemonic.mnemonicId)
  )
}

/** A row the checks read back: what kind of finding it is, and its id. */
export type CheckRow = {
  kind: "existing" | "foreign-card" | "foreign-mnemonic" | "author-email"
  id: string
}

/**
 * Read-only queries to run before importing, answering `CheckRow`s: the course's
 * words, ids in the file someone else has, and another account with Klopo's email.
 */
export function importChecks(file: CourseFile): string[] {
  const courseId = text(file.course.courseId)
  return [
    `SELECT 'existing' AS kind, id FROM cards WHERE course_id = ${courseId}`,
    `SELECT 'author-email' AS kind, id FROM users WHERE email = ${text(STARTER_AUTHOR.email)} AND id <> ${text(STARTER_AUTHOR.id)}`,
    ...inGroups(file.cards.map((card) => card.cardId)).map(
      (ids) =>
        `SELECT 'foreign-card' AS kind, id FROM cards WHERE id IN (${ids}) AND course_id <> ${courseId}`
    ),
    ...inGroups(mnemonicIds(file)).map(
      (ids) =>
        `SELECT 'foreign-mnemonic' AS kind, m.id FROM mnemonics m JOIN cards c ON c.id = m.card_id WHERE m.id IN (${ids}) AND (m.author_id IS NOT ${text(STARTER_AUTHOR.id)} OR c.course_id <> ${courseId})`
    ),
  ]
}

export type ImportPlan = {
  /** Words in the database that the file no longer has. */
  removedCards: string[]
  /** Card ids in the file that another course already uses. */
  takenCardIds: string[]
  /** Mnemonic ids in the file that a learner or another course already uses. */
  takenMnemonicIds: string[]
  /** Accounts other than Klopo's that hold Klopo's email. */
  authorEmailHeldBy: string[]
}

/** Reads the checks' rows: what this import would remove, and what it can't take. */
export function planImport(
  file: CourseFile,
  rows: readonly CheckRow[]
): ImportPlan {
  const inFile = new Set(file.cards.map((card) => card.cardId))
  const ids = (kind: CheckRow["kind"]): string[] =>
    rows
      .filter((row) => row.kind === kind)
      .map((row) => row.id)
      .sort()
  return {
    removedCards: ids("existing").filter((id) => !inFile.has(id)),
    takenCardIds: ids("foreign-card"),
    takenMnemonicIds: ids("foreign-mnemonic"),
    authorEmailHeldBy: ids("author-email"),
  }
}

/**
 * The statements that load the file, in order, safe to run again. Words keep
 * their ids, so learners' progress stays; only `removeMissing` deletes any.
 */
export function importStatements(
  file: CourseFile,
  { now, removeMissing }: { now: Date; removeMissing: boolean }
): string[] {
  const { course, cards } = file
  const courseId = text(course.courseId)
  // Every row this import writes carries this stamp, so the rest can be found after.
  const stamp = String(now.getTime())
  const statements: string[] = []

  statements.push(
    `INSERT INTO users (id, name, email, email_verified, ui_locale)
VALUES (${text(STARTER_AUTHOR.id)}, ${text(STARTER_AUTHOR.name)}, ${text(STARTER_AUTHOR.email)}, 1, 'en')
ON CONFLICT (id) DO UPDATE SET name = excluded.name`
  )

  statements.push(
    upsert("courses", [
      ["id", courseId, KEPT],
      ["title", text(course.title)],
      ["learning_language", text(course.learningLanguage)],
      ["answer_language", text(course.answerLanguage)],
      ["description", text(course.description)],
      [
        "published_at",
        course.published ? stamp : "NULL",
        // A course already published keeps its date; unpublishing hides it again.
        "CASE WHEN excluded.published_at IS NULL THEN NULL ELSE coalesce(courses.published_at, excluded.published_at) END",
      ],
      ["source", text(course.source)],
      ["license", text(course.license)],
      ["attribution", textOrNull(course.attribution)],
      ["follows", textOrNull(course.follows)],
      ["updated_at", stamp],
    ])
  )

  // Out of the way first, so a reordered word can take a place another still holds.
  statements.push(
    `UPDATE cards SET position = -position WHERE course_id = ${courseId} AND position > 0`
  )

  cards.forEach((card, index) => {
    statements.push(
      upsert(
        "cards",
        [
          ["id", text(card.cardId), KEPT],
          ["course_id", courseId, KEPT],
          ["position", String(index + 1)],
          ["term", text(card.term)],
          ["part_of_speech", text(card.partOfSpeech)],
          ["gender", textOrNull(card.gender)],
          ["answers", text(JSON.stringify(card.answers))],
          ["phonetic", text(card.phonetic)],
          ["example_text", text(card.example.text)],
          ["example_translation", text(card.example.translation)],
          ["meaning_image_src", textOrNull(card.meaningImage?.src)],
          ["meaning_image_alt", textOrNull(card.meaningImage?.alt)],
          ["ignore_case", card.ignoreCase === true ? "1" : "0"],
          ["updated_at", stamp],
        ],
        "cards.course_id = excluded.course_id"
      )
    )
    for (const mnemonic of card.mnemonics ?? []) {
      statements.push(
        upsert(
          "mnemonics",
          [
            ["id", text(mnemonic.mnemonicId), KEPT],
            ["card_id", text(card.cardId), KEPT],
            ["author_id", text(STARTER_AUTHOR.id), KEPT],
            ["content_locale", text(mnemonic.contentLocale)],
            ["story", text(JSON.stringify(mnemonic.story))],
            ["upvotes", "0", KEPT],
            ["image_src", textOrNull(mnemonic.image?.src)],
            ["image_alt", textOrNull(mnemonic.image?.alt)],
            ["updated_at", stamp],
          ],
          "mnemonics.author_id = excluded.author_id AND mnemonics.card_id = excluded.card_id"
        )
      )
    }
  })

  // Starter stories the file no longer has. Learners' own are never touched.
  statements.push(
    `DELETE FROM mnemonics WHERE author_id = ${text(STARTER_AUTHOR.id)} AND updated_at <> ${stamp} AND card_id IN (SELECT id FROM cards WHERE course_id = ${courseId})`
  )

  // Words the file no longer has are still at a negative place. Deleting one
  // deletes every learner's progress on it, so it takes `removeMissing`.
  if (removeMissing) {
    statements.push(
      `DELETE FROM cards WHERE course_id = ${courseId} AND position < 0`
    )
  }

  return statements
}
