CREATE TABLE `study_quarter_hours` (
	`user_id` text NOT NULL,
	`quarter_hour` integer NOT NULL,
	PRIMARY KEY(`user_id`, `quarter_hour`),
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
