-- Strict spelling (#147): the languages a learner spells strictly in, words whose
-- capitals don't matter, how each recalled word was spelled, and a spelling track
-- per card beside recall's. Nothing saved before changes meaning: no learner is
-- strict, every card's capitals matter, and no review says how it was spelled.
--
-- drizzle-kit would rebuild cards, reviews and learner_settings for the CHECKs,
-- which on D1 deletes every row that hangs off cards. SQLite can add a column with
-- a named CHECK instead, as 0018 and 0023 do. A CHECK can't hold a subquery, so
-- triggers check each slip kind and language, as 0002 checks language tags.
-- Written by hand.

CREATE TABLE `spelling_progress` (
	`user_id` text NOT NULL,
	`card_id` text NOT NULL,
	`state` text NOT NULL,
	`due` integer NOT NULL,
	`last_review` integer,
	`stability` real NOT NULL,
	`stability_fast` real NOT NULL,
	`difficulty` real NOT NULL,
	`reps` integer NOT NULL,
	`lapses` integer NOT NULL,
	`learning_step` integer NOT NULL,
	`scheduled_days` real NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	PRIMARY KEY(`user_id`, `card_id`),
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`card_id`) REFERENCES `cards`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "spelling_progress_state_check" CHECK("spelling_progress"."state" in ('new', 'learning', 'review', 'relearning')),
	CONSTRAINT "spelling_progress_counts_check" CHECK("spelling_progress"."reps" >= 0 and "spelling_progress"."lapses" >= 0 and "spelling_progress"."learning_step" >= 0)
);
--> statement-breakpoint
ALTER TABLE `cards` ADD `ignore_case` integer DEFAULT false NOT NULL
	CONSTRAINT "cards_ignore_case_check" CHECK("ignore_case" in (0, 1));--> statement-breakpoint
ALTER TABLE `learner_settings` ADD `strict_spelling` text DEFAULT '[]' NOT NULL
	CONSTRAINT "learner_settings_strict_spelling_check" CHECK(json_valid("strict_spelling") and json_type("strict_spelling") = 'array');--> statement-breakpoint
ALTER TABLE `reviews` ADD `spelling_strict` integer;--> statement-breakpoint
-- On the second column, as SQLite checks a new column's CHECK when it is added.
ALTER TABLE `reviews` ADD `spelling_errors` text
	CONSTRAINT "reviews_spelling_check" CHECK(("spelling_strict" is null and "spelling_errors" is null) or ("spelling_strict" is not null and "spelling_strict" in (0, 1) and "spelling_errors" is not null and json_valid("spelling_errors") and json_type("spelling_errors") = 'array'));--> statement-breakpoint
CREATE TRIGGER reviews_spelling_errors_check_insert
BEFORE INSERT ON reviews
WHEN json_valid(NEW.spelling_errors) AND EXISTS (
  SELECT 1 FROM json_each(NEW.spelling_errors)
  WHERE value NOT IN ('letters', 'accent', 'case', 'punctuation', 'spacing')
)
BEGIN
  SELECT RAISE(ABORT, 'reviews_spelling_errors_check');
END;--> statement-breakpoint
CREATE TRIGGER reviews_spelling_errors_check_update
BEFORE UPDATE OF spelling_errors ON reviews
WHEN json_valid(NEW.spelling_errors) AND EXISTS (
  SELECT 1 FROM json_each(NEW.spelling_errors)
  WHERE value NOT IN ('letters', 'accent', 'case', 'punctuation', 'spacing')
)
BEGIN
  SELECT RAISE(ABORT, 'reviews_spelling_errors_check');
END;--> statement-breakpoint
CREATE TRIGGER learner_settings_strict_spelling_languages_check_insert
BEFORE INSERT ON learner_settings
WHEN json_valid(NEW.strict_spelling) AND EXISTS (
  SELECT 1 FROM json_each(NEW.strict_spelling)
  WHERE type != 'text' OR NOT (value GLOB '[a-z][a-z]' OR value GLOB '[a-z][a-z][a-z]')
)
BEGIN
  SELECT RAISE(ABORT, 'learner_settings_strict_spelling_languages_check');
END;--> statement-breakpoint
CREATE TRIGGER learner_settings_strict_spelling_languages_check_update
BEFORE UPDATE OF strict_spelling ON learner_settings
WHEN json_valid(NEW.strict_spelling) AND EXISTS (
  SELECT 1 FROM json_each(NEW.strict_spelling)
  WHERE type != 'text' OR NOT (value GLOB '[a-z][a-z]' OR value GLOB '[a-z][a-z][a-z]')
)
BEGIN
  SELECT RAISE(ABORT, 'learner_settings_strict_spelling_languages_check');
END;
