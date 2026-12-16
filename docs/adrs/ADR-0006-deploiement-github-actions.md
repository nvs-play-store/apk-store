# ADR-0006 — Déploiement GitHub Actions

Statut : Décidé

## Contexte

Hébergement Alwaysdata, pas d'accès SSH pour l'agent ; déploiement reproductible depuis GitHub.

## Décision

Push sur `main` → workflow : tests si présents, build, migrations bloquantes, `.env` régénéré depuis des secrets Actions individuels, nettoyage du dossier du site en préservant les 2 `.pem` (hash vérifiés) et `storage/`/`uploads/`, copie SCP du **contenu** de `.output` à la racine du dossier, redémarrage via l'API REST Alwaysdata.

```mermaid
flowchart TD
  P[Push main] --> T[Tests + build]
  T --> M{Migrations OK ?}
  M -->|non| STOP[Déploiement bloqué]
  M -->|oui| ENV[Génération .env depuis secrets]
  ENV --> CLEAN[Nettoyage sauf .pem et storage/uploads]
  CLEAN --> SCP[Copie SCP contenu .output à la racine]
  SCP --> RESTART[Redémarrage API Alwaysdata]
```

## Conséquences

- Un 502 transitoire pendant le redémarrage est normal.
- Le gabarit du workflow vit dans `ci/deploy.yml` ; la copie active `.github/workflows/deploy.yml` est synchronisée par Nicolas (l'agent n'a pas la permission workflows).
