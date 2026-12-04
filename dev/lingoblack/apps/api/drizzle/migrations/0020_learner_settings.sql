CREATE TABLE `learner_settings` (
	`user_id` text PRIMARY KEY NOT NULL,
	`new_words_per_day` integer DEFAULT 10 NOT NULL,
	`auto_play` integer DEFAULT true NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "learner_settings_new_words_per_day_check" CHECK("learner_settings"."new_words_per_day" in (5, 10, 15, 20)),
	CONSTRAINT "learner_settings_auto_play_check" CHECK("learner_settings"."auto_play" in (0, 1))
);
