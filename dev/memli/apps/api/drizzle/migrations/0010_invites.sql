CREATE TABLE `invites` (
	`code_hash` text PRIMARY KEY NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`claimed_by` text,
	`claimed_at` integer,
	`revoked_at` integer,
	FOREIGN KEY (`claimed_by`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null,
	CONSTRAINT "invites_claimed_check" CHECK("invites"."claimed_by" is null or "invites"."claimed_at" is not null)
);
--> statement-breakpoint
CREATE INDEX `invites_claimed_by_idx` ON `invites` (`claimed_by`);