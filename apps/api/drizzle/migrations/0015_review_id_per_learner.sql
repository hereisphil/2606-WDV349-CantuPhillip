-- A review id is unique per learner, not across them (#185): the primary key
-- is (user_id, id). SQLite can't change a primary key, so drizzle-kit rebuilds
-- the table. Every saved review is kept as it is.
--
-- Dropping the old table drops its trigger too, so the last statement makes
-- 0014's reviews_study_quarter_hour again, unchanged. Added by hand.

PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_reviews` (
	`id` text NOT NULL,
	`user_id` text NOT NULL,
	`card_id` text NOT NULL,
	`outcome` text NOT NULL,
	`rating` integer NOT NULL,
	`reviewed_at` integer NOT NULL,
	`duration_ms` integer,
	`prior_state` text NOT NULL,
	`prior_due` integer NOT NULL,
	`prior_last_review` integer,
	`prior_stability` real NOT NULL,
	`prior_stability_fast` real NOT NULL,
	`prior_difficulty` real NOT NULL,
	`prior_learning_step` integer NOT NULL,
	`prior_scheduled_days` real NOT NULL,
	PRIMARY KEY(`user_id`, `id`),
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`card_id`) REFERENCES `cards`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "reviews_outcome_check" CHECK("__new_reviews"."outcome" in ('missed', 'tough', 'got_it', 'easy', 'known')),
	CONSTRAINT "reviews_rating_check" CHECK("__new_reviews"."rating" between 1 and 4),
	CONSTRAINT "reviews_duration_check" CHECK("__new_reviews"."duration_ms" is null or "__new_reviews"."duration_ms" >= 0),
	CONSTRAINT "reviews_prior_state_check" CHECK("__new_reviews"."prior_state" in ('new', 'learning', 'review', 'relearning'))
);
--> statement-breakpoint
INSERT INTO `__new_reviews`("id", "user_id", "card_id", "outcome", "rating", "reviewed_at", "duration_ms", "prior_state", "prior_due", "prior_last_review", "prior_stability", "prior_stability_fast", "prior_difficulty", "prior_learning_step", "prior_scheduled_days") SELECT "id", "user_id", "card_id", "outcome", "rating", "reviewed_at", "duration_ms", "prior_state", "prior_due", "prior_last_review", "prior_stability", "prior_stability_fast", "prior_difficulty", "prior_learning_step", "prior_scheduled_days" FROM `reviews`;--> statement-breakpoint
DROP TABLE `reviews`;--> statement-breakpoint
ALTER TABLE `__new_reviews` RENAME TO `reviews`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `reviews_user_reviewed_at_idx` ON `reviews` (`user_id`,`reviewed_at`);--> statement-breakpoint
CREATE TRIGGER reviews_study_quarter_hour
AFTER INSERT ON reviews
BEGIN
  INSERT OR IGNORE INTO study_quarter_hours (user_id, quarter_hour)
  VALUES (NEW.user_id, NEW.reviewed_at / 900000);
END;
