-- Fills study_quarter_hours (#182): every quarter hour a learner reviewed in,
-- so days of study reads one row per quarter hour, never the whole log.
--
-- A trigger, not route code, so every way a review is saved records its
-- quarter hour. `reviewed_at` is milliseconds; integer division by 900,000
-- gives the quarter hours since 1970. No time zone's offset splits one, so
-- core can date each in any zone. A repeat is ignored by the primary key.
--
-- Written by hand (drizzle-kit generate --custom): Drizzle does not model
-- triggers, so src/db/schema.ts points here from the table.

CREATE TRIGGER reviews_study_quarter_hour
AFTER INSERT ON reviews
BEGIN
  INSERT OR IGNORE INTO study_quarter_hours (user_id, quarter_hour)
  VALUES (NEW.user_id, NEW.reviewed_at / 900000);
END;
--> statement-breakpoint
-- Every review saved before this migration.
INSERT OR IGNORE INTO study_quarter_hours (user_id, quarter_hour)
SELECT DISTINCT user_id, reviewed_at / 900000 FROM reviews;
