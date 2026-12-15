-- Après un reset de base, aucun compte n'est super-admin et l'administration
-- est inaccessible. Si aucun super-admin n'existe, promouvoir le premier
-- compte créé. Sans effet si un super-admin existe déjà.
UPDATE `user`
SET `is_super_admin` = 1
WHERE `id` = (SELECT MIN(`id`) FROM (SELECT `id` FROM `user`) AS `u`)
  AND NOT EXISTS (SELECT 1 FROM (SELECT `id` FROM `user` WHERE `is_super_admin` = 1) AS `a`);
