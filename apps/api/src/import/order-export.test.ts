import { DatabaseSync } from "node:sqlite"
import { describe, expect, it } from "vitest"

import { orderExport } from "./order-export"

/** The shape `wrangler d1 export` writes: each table's rows right after it. */
const exported = `PRAGMA defer_foreign_keys=TRUE;
CREATE TABLE IF NOT EXISTS "d1_migrations"(id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT);
INSERT INTO "d1_migrations" ("id","name") VALUES(1,'0000_initial_schema.sql');
CREATE TABLE \`cards\` (\`id\` text PRIMARY KEY, \`course_id\` text NOT NULL,
  FOREIGN KEY (\`course_id\`) REFERENCES \`courses\`(\`id\`) ON DELETE cascade);
INSERT INTO "cards" ("id","course_id") VALUES('c-1','es');
INSERT INTO "cards" ("id","course_id") VALUES('c-2','es');
CREATE TABLE \`courses\` (\`id\` text PRIMARY KEY, \`title\` text);
INSERT INTO "courses" ("id","title") VALUES('es','Spanish; with a semicolon');
DELETE FROM sqlite_sequence;
INSERT INTO "sqlite_sequence" ("name","seq") VALUES('d1_migrations',1);
CREATE INDEX \`cards_course_idx\` ON \`cards\` (\`course_id\`);
CREATE TRIGGER courses_title_check BEFORE INSERT ON courses
BEGIN
  SELECT CASE WHEN NEW.title = '' THEN RAISE(ABORT, 'no title') END;
END;
`

/** Loads SQL one statement at a time, foreign keys on, as D1 does. */
function load(sql: string): DatabaseSync {
  const db = new DatabaseSync(":memory:")
  db.exec("PRAGMA foreign_keys = ON")
  db.exec(sql)
  return db
}

describe("orderExport", () => {
  it("fails as exported: a child's rows come before its parent table", () => {
    expect(() =>
      load(exported.replace("PRAGMA defer_foreign_keys=TRUE;", ""))
    ).toThrow()
  })

  it("loads into an empty database once ordered", () => {
    const db = load(
      orderExport(exported).replace("PRAGMA defer_foreign_keys=TRUE;", "")
    )

    expect(db.prepare("SELECT id FROM cards ORDER BY id").all()).toEqual([
      { id: "c-1" },
      { id: "c-2" },
    ])
    expect(db.prepare("SELECT title FROM courses").get()).toEqual({
      title: "Spanish; with a semicolon",
    })
    expect(db.prepare("SELECT seq FROM sqlite_sequence").get()).toEqual({
      seq: 1,
    })
  })

  it("puts every table first, then parents' rows, and keeps the tail as written", () => {
    const ordered = orderExport(exported)
    const at = (text: string): number => ordered.indexOf(text)

    expect(at("CREATE TABLE `courses`")).toBeLessThan(at('INSERT INTO "cards"'))
    expect(at('INSERT INTO "courses"')).toBeLessThan(at('INSERT INTO "cards"'))
    expect(at("VALUES('c-1'")).toBeLessThan(at("VALUES('c-2'"))
    expect(at("DELETE FROM sqlite_sequence")).toBeGreaterThan(
      at('INSERT INTO "cards"')
    )
    expect(
      ordered.endsWith(exported.slice(exported.indexOf("CREATE INDEX")))
    ).toBe(true)
  })

  it("refuses a statement it doesn't expect", () => {
    expect(() => orderExport("CREATE VIEW v AS SELECT 1;")).toThrow(
      "Unexpected statement"
    )
  })
})
