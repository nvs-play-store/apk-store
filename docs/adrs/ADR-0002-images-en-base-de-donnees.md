# ADR-0002 — Images stockées en base de données

Statut : Décidé

## Contexte

Le déploiement supprime et recrée tout le dossier du site (sauf les `.pem` et `storage/`/`uploads/`). Des images sur disque dans le dossier du site seraient perdues à chaque déploiement.

## Décision

Toutes les images utilisateur sont stockées **en base de données** en `longblob` : logos et screenshots de projet (`project_image.bytes`), logo d'organisation (`organisation.logo_bytes`). Elles sont servies par des routes API qui lisent les octets en base. Seuls les APK vivent sur disque, dans `storage/` préservé par le déploiement.

```mermaid
flowchart LR
  UP[Upload multipart] --> API[Route API]
  API -->|bytes longblob| DB[(MySQL)]
  DB -->|lecture| GET[GET /api/projects/id/images/id<br/>GET /api/orgs/id/logo]
  GET --> IMG[Image servie avec son mime type]
```

## Conséquences

- Les images survivent aux déploiements et aux resets du dossier du site.
- La base grossit avec les images ; acceptable à l'échelle du produit.
- Ne jamais écrire une image utilisateur sur le disque du site.
