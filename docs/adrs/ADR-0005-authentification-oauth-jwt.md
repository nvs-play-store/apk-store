# ADR-0005 — Authentification OAuth2 + JWT EdDSA

Statut : Décidé

## Contexte

Le front, et potentiellement des clients tiers, s'authentifient auprès de l'API.

## Décision

OAuth2 (`/api/oauth/token` : grants `password`, `refresh_token`, `authorization_code`, `client_credentials`), JWT signés en EdDSA (paire Ed25519 sur le serveur, chemins dans l'env), access token 15 min, refresh rotatif. Le client public `web` est seedé par migration.

```mermaid
sequenceDiagram
  participant F as Front
  participant A as API /api/oauth/token
  participant D as MySQL
  F->>A: grant password (client web)
  A->>D: vérifie argon2id
  A-->>F: access JWT (15 min) + refresh
  F->>A: appels API avec Authorization Bearer
  F->>A: grant refresh_token quand expiré
  A-->>F: nouvel access JWT
```

## Conséquences

- Le front envoie explicitement l'en-tête Authorization et rafraîchit via `ensureAccessToken()` ; pas de plugin global implicite.
- Rotation des clés = `npm run jwt:generate -- --force` côté serveur, invalide les tokens existants.
