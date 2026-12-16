# ADR-0003 — Structure de données

Statut : Décidé

## Contexte

Schéma MySQL défini dans `server/db/schema.ts` (Drizzle), 19 tables, pas de contraintes FK déclarées : relations par colonnes `*_id` indexées, intégrité assurée par le code applicatif et les transactions.

## Diagramme entité-relation

```mermaid
erDiagram
  user ||--o{ organisation : "crée (created_by_user_id)"
  user ||--o{ organisation_member : "est membre"
  organisation ||--o{ organisation_member : "a des membres"
  organisation ||--o{ project : "contient"
  user ||--o{ project : "crée (created_by_user_id)"
  project ||--o{ project_image : "logo + screenshots (bytes en base)"
  project ||--o{ project_version : "versions"
  project_version ||--o{ apk_artifact : "APK sur disque"
  project ||--o{ project_to_tag : "tagué"
  project_tag ||--o{ project_to_tag : "regroupe"
  user ||--o{ project_subscription : "s'abonne"
  project ||--o{ project_subscription : "abonnés"
  project ||--o{ download_event : "téléchargements"
  user ||--o{ notification : "reçoit"
  user ||--o{ oauth_auth_code : "codes OAuth"
  user ||--o{ oauth_refresh_token : "refresh tokens"
  oauth_client ||--o{ oauth_auth_code : "émet"
  contact_subject ||--o{ contact_message : "sujet"
```

## Tables

| Table | Rôle |
|---|---|
| `user` | Comptes (email unique, mot de passe argon2id, `is_super_admin`) |
| `organisation` | Organisations (slug unique, créateur, `logo_mime_type`/`logo_bytes`) |
| `organisation_member` | Membres et rôles `ADMIN`/`DEVELOPER`/`USER` (PK composite) |
| `project` | Projets (org, slug, plateforme, visibilité, `logo_image_id`, créateur) |
| `project_image` | Images de projet, `bytes` longblob en base |
| `project_version` | Versions (changelog markdown, bêta, APK courant) |
| `apk_artifact` | Fichiers APK sur disque (chemin, taille, sha256) |
| `project_tag` / `project_to_tag` | Tags des projets |
| `project_subscription` | Abonnements utilisateur → projet |
| `download_event` | Événements de téléchargement (stats) |
| `domain_event` | Événements métier |
| `notification` | Notifications utilisateur |
| `oauth_client` / `oauth_auth_code` / `oauth_refresh_token` | OAuth2 (client `web` seedé par migration) |
| `verification_code` | Codes email (vérification, reset) |
| `contact_subject` / `contact_message` | Formulaire de contact |

## Conséquences

- Toute nouvelle table/colonne = migration Drizzle versionnée + mise à jour de ce diagramme.
- `updated_at` utilise `$onUpdateFn(() => new Date())` (jamais `sql\`CURRENT_TIMESTAMP\``, qui casse `mapToDriverValue`).
