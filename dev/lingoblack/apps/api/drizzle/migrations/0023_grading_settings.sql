-- Grading settings (#133): how a learner grades a card, the FSRS desired
-- retention their reviews are scheduled for, and whether grade buttons use
-- FSRS's own names. The defaults are what every learner had before.
--
-- drizzle-kit would rebuild the table for the CHECKs. SQLite can add a column
-- with a named CHECK instead, as 0018 does. Written by hand.

ALTER TABLE `learner_settings` ADD `grading_mode` text DEFAULT 'assistive' NOT NULL
	CONSTRAINT "learner_settings_grading_mode_check" CHECK("grading_mode" in ('assistive', 'simple', 'full'));--> statement-breakpoint
ALTER TABLE `learner_settings` ADD `desired_retention` real DEFAULT 0.9 NOT NULL
	CONSTRAINT "learner_settings_desired_retention_check" CHECK("desired_retention" in (0.85, 0.9, 0.95));--> statement-breakpoint
ALTER TABLE `learner_settings` ADD `show_fsrs_names` integer DEFAULT false NOT NULL
	CONSTRAINT "learner_settings_show_fsrs_names_check" CHECK("show_fsrs_names" in (0, 1));
