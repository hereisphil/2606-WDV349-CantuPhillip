-- The starter mnemonics were credited to "Memli". The product is LingoBlack
-- now, and they are credited to Klopo, its mascot (#215, decision 2).
-- `mnemonics.author_id` is ON UPDATE no action, so the id can't change in
-- place: add Klopo, move the mnemonics to him, then delete the old row.
-- Deleting first would set every author_id to null (ON DELETE set null).
INSERT OR IGNORE INTO `users` (`id`, `name`, `email`, `email_verified`, `image`, `ui_locale`, `terms_version`, `terms_accepted_at`, `created_at`, `updated_at`)
SELECT 'usr_klopo', 'Klopo', 'authors@lingoblack.invalid', `email_verified`, `image`, `ui_locale`, `terms_version`, `terms_accepted_at`, `created_at`, `updated_at`
FROM `users`
WHERE `id` = 'usr_memli';
--> statement-breakpoint
UPDATE `mnemonics` SET `author_id` = 'usr_klopo' WHERE `author_id` = 'usr_memli';
--> statement-breakpoint
DELETE FROM `users` WHERE `id` = 'usr_memli';
--> statement-breakpoint
-- The seed's made-up addresses moved from memli.test to lingoblack.test.
-- Only seeded rows match; no learner signs in with one.
UPDATE `users`
SET `email` = replace(`email`, '.memli.test', '.lingoblack.test')
WHERE `email` LIKE '%@seed.memli.test' OR `email` = 'learner@prototype.memli.test';
