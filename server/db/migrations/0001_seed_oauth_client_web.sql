-- Le front se connecte avec client_id = 'web' (useAuth.login) : sans cette
-- ligne dans oauth_client, /api/oauth/token répond invalid_client et le
-- login est impossible. INSERT IGNORE : sans effet si le client existe déjà.
INSERT IGNORE INTO `oauth_client` (`id`, `name`, `redirect_uris_json`, `client_secret_hash`, `is_confidential`)
VALUES ('web', 'APK Store Web', JSON_ARRAY(), NULL, 0);
