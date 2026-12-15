-- Le compte propriétaire du site doit être super-admin (administration).
UPDATE `user` SET `is_super_admin` = 1
WHERE `email` = 'nicolachoquet06250@gmail.com';
