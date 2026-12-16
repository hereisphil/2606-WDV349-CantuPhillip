/// <reference types="node" />
import { existsSync, readdirSync } from "node:fs"
import { join } from "node:path"
import type { DatabaseSync } from "node:sqlite"
import { courseSchema } from "@workspace/schemas/content/course"
import { meaningImageSrcSchema } from "@workspace/schemas/content/card"
import { mnemonicImageSrcSchema } from "@workspace/schemas/content/mnemonic"
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest"

import { database } from "./client"
import { cardsById } from "./content"
import { startD1 } from "./test-d1"
import {
  apiRoot,
  countRows,
  migratedDatabase,
  migrationStatements,
  seed,
} from "./test-database"

/**
 * Runs the hand-written `seed/prototype.sql` and reads the rows as the API
 * sends them, to catch a bad part of speech, broken JSON or a missing picture.
 */

type Row = Record<string, unknown>

let db: DatabaseSync
let d1: Awaited<ReturnType<typeof startD1>>

// The seed on a real D1 too: the API's own mappers (`cardsById`) only read that.
beforeAll(async () => {
  d1 = await startD1()
  await d1.run(migrationStatements())
  await d1.seed()
})

afterAll(async () => {
  await d1.stop()
})

beforeEach(() => {
  db = migratedDatabase()
  seed(db)
})

function all(sql: string, ...params: string[]): Row[] {
  return db.prepare(sql).all(...params)
}

function seededCourses(): Row[] {
  return all(`
    SELECT id AS courseId, title, learning_language AS learningLanguage,
      answer_language AS answerLanguage
    FROM courses ORDER BY id`)
}

describe("the seeded prototype learner", () => {
  it("is a real users row, the one useViewer() stands in for", () => {
    expect(
      all(
        "SELECT id, name, email, ui_locale FROM users WHERE id = ?",
        "usr_prototype_01"
      ).map((row) => ({ ...row }))
    ).toEqual([
      {
        id: "usr_prototype_01",
        name: "Phillip",
        email: "learner@prototype.lingoblack.test",
        ui_locale: "en",
      },
    ])
  })

  it("starts with no progress, so every seeded card is new", () => {
    expect(countRows(db, "user_progress")).toBe(0)
  })

  it("has added every seeded course, so the dashboard lists them all", () => {
    const enrolled = all(
      "SELECT course_id FROM enrollments WHERE user_id = ? ORDER BY course_id",
      "usr_prototype_01"
    ).map((row) => row.course_id)

    expect(enrolled).toEqual(seededCourses().map((course) => course.courseId))
  })
})

describe("the seeded courses", () => {
  it("are valid courses, each with a learning and an answer language", () => {
    const courses = seededCourses()

    expect(courses.length).toBeGreaterThan(0)
    for (const course of courses) {
      expect(courseSchema.safeParse(course).error?.issues).toBeUndefined()
    }
  })

  it("are all in the catalog, each saying what it teaches and where from", () => {
    const unlisted = all(`
      SELECT id FROM courses
      WHERE published_at IS NULL OR description IS NULL
        OR source IS NULL OR license IS NULL`)

    expect(unlisted).toEqual([])
  })

  it("hold only valid cards and mnemonics, and are never empty", async () => {
    let mnemonicCount = 0
    for (const course of seededCourses()) {
      const courseId = String(course.courseId)
      const cardIds = all("SELECT id FROM cards WHERE course_id = ?", courseId)
        .map((row) => String(row.id))
        .sort()

      // The API leaves out a card or a mnemonic its schema refuses.
      const cards = await cardsById(database(d1.env.DB), cardIds)

      expect(cardIds.length, courseId).toBeGreaterThan(0)
      expect([...cards.keys()].sort(), courseId).toEqual(cardIds)
      for (const card of cards.values()) {
        mnemonicCount += card.mnemonics?.length ?? 0
      }
    }
    expect(mnemonicCount).toBe(countRows(db, "mnemonics"))
  })

  it("number each course's cards from 1 with no gaps", () => {
    for (const course of seededCourses()) {
      const positions = all(
        "SELECT position FROM cards WHERE course_id = ? ORDER BY position",
        String(course.courseId)
      ).map((row) => row.position)

      expect(positions, String(course.courseId)).toEqual(
        positions.map((_, index) => index + 1)
      )
    }
  })
})

describe("the seeded mnemonics", () => {
  it("come with a picture and without one, so both layouts have a card", () => {
    const [counts] = all(`
      SELECT count(image_src) AS pictured, count(*) - count(image_src) AS plain
      FROM mnemonics`)

    expect(Number(counts?.pictured)).toBeGreaterThan(0)
    expect(Number(counts?.plain)).toBeGreaterThan(0)
  })

  it("only point at pictures the web app serves", () => {
    const webPublic = join(apiRoot, "../web/public")
    const missing = all(
      "SELECT image_src FROM mnemonics WHERE image_src IS NOT NULL"
    )
      .map((row) => String(row.image_src))
      .filter((src) => !existsSync(join(webPublic, src)))

    expect(missing).toEqual([])
  })

  it("ship every picture under a name the image rule takes", () => {
    const folder = join(apiRoot, "../web/public/mnemonics")
    const refused = readdirSync(folder)
      .map((file) => `/mnemonics/${file}`)
      .filter((src) => !mnemonicImageSrcSchema.safeParse(src).success)

    expect(refused).toEqual([])
  })

  it("leave some cards without one, so that state shows in a real course", () => {
    const [bare] = all(`
      SELECT count(*) AS n FROM cards
      WHERE id NOT IN (SELECT card_id FROM mnemonics)`)

    expect(Number(bare?.n)).toBeGreaterThan(0)
  })
})

describe("the seeded meaning pictures (#248)", () => {
  it("give some cards a picture of their meaning and leave others without", () => {
    const [counts] = all(`
      SELECT count(meaning_image_src) AS pictured,
        count(*) - count(meaning_image_src) AS plain
      FROM cards`)

    expect(Number(counts?.pictured)).toBeGreaterThan(0)
    expect(Number(counts?.plain)).toBeGreaterThan(0)
  })

  it("only point at pictures the web app serves", () => {
    const webPublic = join(apiRoot, "../web/public")
    const missing = all(
      "SELECT meaning_image_src FROM cards WHERE meaning_image_src IS NOT NULL"
    )
      .map((row) => String(row.meaning_image_src))
      .filter((src) => !existsSync(join(webPublic, src)))

    expect(missing).toEqual([])
  })

  it("ship every picture under a name the meaning picture rule takes", () => {
    const folder = join(apiRoot, "../web/public/meaning-pictures")
    // The credit and license travel with the pictures; every other file is one.
    const refused = readdirSync(folder)
      .filter((file) => file !== "README.md" && file !== "LICENSE")
      .map((file) => `/meaning-pictures/${file}`)
      .filter((src) => !meaningImageSrcSchema.safeParse(src).success)

    expect(refused).toEqual([])
  })
})

describe("seeding again", () => {
  const tables = ["users", "courses", "cards", "mnemonics", "enrollments"]
  const counts = (): number[] => tables.map((table) => countRows(db, table))

  it("adds no duplicate rows", () => {
    const before = counts()
    seed(db)

    expect(counts()).toEqual(before)
  })

  it("keeps the learner's progress", () => {
    db.exec(`
      INSERT INTO user_progress (user_id, card_id, state, due, last_review,
        stability, stability_fast, difficulty, reps, lapses, learning_step,
        scheduled_days)
      VALUES ('usr_prototype_01', 'es-gato', 'review', 1794700000000,
        1794600000000, 3.2, 0.4, 5.1, 2, 0, 0, 1.15)`)
    seed(db)

    expect(
      all("SELECT card_id, reps FROM user_progress").map((row) => ({ ...row }))
    ).toEqual([{ card_id: "es-gato", reps: 2 }])
  })

  it("picks up an edit to a seeded row", () => {
    db.exec("UPDATE cards SET term = 'perro' WHERE id = 'es-gato'")
    seed(db)

    expect(all("SELECT term FROM cards WHERE id = 'es-gato'")[0]?.term).toBe(
      "gato"
    )
  })
})
