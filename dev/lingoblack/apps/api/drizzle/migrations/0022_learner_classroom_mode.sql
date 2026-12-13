-- Classroom mode, a Learning Setting (#134): leaving the window pauses a
-- session and hides its card. Off unless the learner turns it on.
--
-- drizzle-kit would rebuild learner_settings for the CHECK, and its copy reads
-- classroom_mode from the old table, which has none. SQLite can add a column
-- with a named CHECK instead, as 0019 does. Every row starts at 0, so all pass.
-- Written by hand.

ALTER TABLE `learner_settings` ADD `classroom_mode` integer DEFAULT false NOT NULL
	CONSTRAINT "learner_settings_classroom_mode_check" CHECK("classroom_mode" in (0, 1));
