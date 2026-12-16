-- Course settings (#315): what one learner changed for one course. A NULL
-- follows their Learning Settings, and a course with none changed has no row.

CREATE TABLE `course_settings` (
	`user_id` text NOT NULL,
	`course_id` text NOT NULL,
	`new_words_per_day` integer,
	`auto_play` integer,
	`desired_retention` real,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	PRIMARY KEY(`user_id`, `course_id`),
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`course_id`) REFERENCES `courses`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "course_settings_new_words_per_day_check" CHECK("course_settings"."new_words_per_day" is null or "course_settings"."new_words_per_day" in (5, 10, 15, 20)),
	CONSTRAINT "course_settings_auto_play_check" CHECK("course_settings"."auto_play" is null or "course_settings"."auto_play" in (0, 1)),
	CONSTRAINT "course_settings_desired_retention_check" CHECK("course_settings"."desired_retention" is null or "course_settings"."desired_retention" in (0.85, 0.9, 0.95))
);
--> statement-breakpoint
CREATE INDEX `course_settings_course_idx` ON `course_settings` (`course_id`);