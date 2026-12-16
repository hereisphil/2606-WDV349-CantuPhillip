-- LingoBlack's own rate-limit counts get their own table (#185). They shared
-- Better Auth's rate_limits, which prunes every row older than its own longest
-- window, so a count with a longer window (the daily review budget) reset early.
--
-- The rows already counting move across, so a deploy resets no one's limits.
-- The move is added by hand.

CREATE TABLE `request_counts` (
	`key` text PRIMARY KEY NOT NULL,
	`count` integer NOT NULL,
	`window_start` integer NOT NULL,
	CONSTRAINT "request_counts_count_check" CHECK("request_counts"."count" > 0)
);
--> statement-breakpoint
INSERT INTO request_counts (key, count, window_start)
SELECT key, count, last_request FROM rate_limits
WHERE key LIKE 'lingoblack|%' AND count > 0;--> statement-breakpoint
DELETE FROM rate_limits WHERE key LIKE 'lingoblack|%';
