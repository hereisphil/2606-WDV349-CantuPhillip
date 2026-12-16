-- Each review keeps how the word was tested (#245). Every review saved before
-- this was the typing card, so the default marks them meaning-typed.
--
-- drizzle-kit would rebuild the table for the CHECK, which drops 0014's
-- trigger. SQLite can add a column with a named CHECK instead. Written by hand.

ALTER TABLE `reviews` ADD `exercise` text DEFAULT 'meaning-typed' NOT NULL
	CONSTRAINT "reviews_exercise_check" CHECK("exercise" in ('meaning-typed', 'listening-flip', 'term-typed', 'picture-flip'));
