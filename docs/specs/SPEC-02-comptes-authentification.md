# SPEC-02 — Comptes et authentification

- Inscription email + mot de passe (argon2id), création d'une première organisation à l'inscription.
- Connexion OAuth2 (`POST /api/oauth/token`, grant `password`, client `web`), JWT EdDSA : access token 15 min, refresh token rotatif.
- Le premier compte créé sur une base vierge devient super-admin (bootstrap).
- Le front stocke la session en localStorage (`apk_store_session_v1`), rafraîchit le token avant les appels sensibles (`ensureAccessToken()`) et envoie explicitement l'en-tête `Authorization: Bearer …` sur chaque appel authentifié.
- Mot de passe oublié / réinitialisation par code de vérification email.
- Rate limiting sur les endpoints sensibles (inscription, connexion, contact).
- Les emails ne contiennent **jamais le mot de passe en clair** : dans le mail de bienvenue, il est masqué par des `*` (un par caractère).
- La session survit à un redémarrage du serveur : un échec transitoire du refresh (502, réseau) ne déconnecte pas ; seule une rejection définitive du refresh token (400/401) efface la session. La vignette utilisateur rafraîchit le token expiré et réessaie pendant le redémarrage au lieu d'afficher « Compte ».
