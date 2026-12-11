-- A course can name the course it comes after, in the same language (#179).
-- The dashboard suggests it once that one is finished. No foreign key, so a
-- course file can name a course that is imported later.

ALTER TABLE `courses` ADD `follows` text;
