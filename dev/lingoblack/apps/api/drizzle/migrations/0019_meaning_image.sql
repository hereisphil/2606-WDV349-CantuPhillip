-- A card can have a picture of its meaning, for the picture card (#248):
-- a path in apps/web/public/meaning-pictures and a description, as a pair.
--
-- drizzle-kit would rebuild cards for the CHECK, and rebuilding cards on D1
-- deletes every learner's progress and reviews on them (see 0002). SQLite
-- can add a column with a named CHECK instead, so the pair's check rides on
-- the second column, once both exist. Every card has neither, so all pass.
-- Written by hand.

ALTER TABLE `cards` ADD `meaning_image_src` text;--> statement-breakpoint
ALTER TABLE `cards` ADD `meaning_image_alt` text
	CONSTRAINT "cards_meaning_image_check" CHECK(("meaning_image_src" is null) = ("meaning_image_alt" is null));
