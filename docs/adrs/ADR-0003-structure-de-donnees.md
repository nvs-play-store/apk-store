# ADR-0003 — Structure de données

Statut : Décidé

## Contexte

Schéma MySQL défini dans `server/db/schema.ts` (Drizzle), 19 tables, pas de contraintes FK déclarées : relations par colonnes `*_id` indexées, intégrité assurée par le code applicatif et les transactions.

## Diagramme entité-relation (tous les champs)

`PK` = clé primaire, `FK` = référence vers une autre table, `NN` = NOT NULL ; sans `NN`, la colonne est nullable.

```mermaid
erDiagram
  user ||--o{ organisation : "created_by_user_id"
  user ||--o{ organisation_member : "user_id"
  organisation ||--o{ organisation_member : "organisation_id"
  organisation ||--o{ project : "organisation_id"
  user ||--o{ project : "created_by_user_id"
  project ||--o{ project_image : "project_id"
  project_image |o--o| project : "logo_image_id"
  project ||--o{ project_version : "project_id"
  project_version ||--o{ apk_artifact : "project_version_id"
  apk_artifact |o--o| project_version : "current_apk_artifact_id"
  project ||--o{ project_to_tag : "project_id"
  project_tag ||--o{ project_to_tag : "tag_id"
  user ||--o{ project_subscription : "user_id"
  project ||--o{ project_subscription : "project_id"
  apk_artifact ||--o{ download_event : "apk_artifact_id"
  project ||--o{ download_event : "project_id"
  organisation ||--o{ download_event : "organisation_id"
  organisation ||--o{ domain_event : "organisation_id"
  project ||--o{ domain_event : "project_id"
  user ||--o{ notification : "user_id"
  oauth_client ||--o{ oauth_auth_code : "client_id"
  user ||--o{ oauth_auth_code : "user_id"
  user ||--o{ oauth_refresh_token : "user_id"
  oauth_client ||--o{ oauth_refresh_token : "client_id"
  user ||--o{ verification_code : "user_id"
  contact_subject ||--o{ contact_message : "subject_id"
  user ||--o{ apk_artifact : "uploaded_by_user_id"
  user |o--o{ download_event : "user_id"
  user {
    bigint id "PK"
    varchar(255) email "NN"
    varchar(100) first_name "NN"
    varchar(100) last_name "NN"
    varchar(255) password_hash "NN"
    boolean must_change_password "NN"
    boolean is_super_admin "NN"
    datetime created_at "NN"
    datetime updated_at "NN"
  }
  organisation {
    bigint id "PK"
    varchar(255) name "NN"
    varchar(255) slug "NN"
    bigint created_by_user_id "FK NN"
    varchar(127) logo_mime_type
    longblob(16000000) logo_bytes
    datetime created_at "NN"
  }
  organisation_member {
    bigint organisation_id "PK FK"
    bigint user_id "PK FK"
    enum role "PK"
    datetime created_at "NN"
  }
  project {
    bigint id "PK"
    bigint organisation_id "FK NN"
    varchar(255) name "NN"
    varchar(255) slug "NN"
    text description
    enum platform "NN"
    boolean is_public "NN"
    bigint logo_image_id "FK"
    bigint created_by_user_id "FK"
    datetime created_at "NN"
    datetime updated_at "NN"
  }
  project_image {
    bigint id "PK"
    bigint project_id "FK NN"
    varchar(127) mime_type "NN"
    longblob(16000000) bytes "NN"
    binary(32) sha256 "NN"
    datetime created_at "NN"
  }
  project_version {
    bigint id "PK"
    bigint project_id "FK NN"
    varchar(64) version_name "NN"
    text changelog
    boolean is_prerelease "NN"
    bigint current_apk_artifact_id "FK"
    datetime created_at "NN"
  }
  apk_artifact {
    bigint id "PK"
    bigint project_version_id "FK NN"
    varchar(1024) file_path "NN"
    bigint file_size "NN"
    binary(32) sha256 "NN"
    varchar(127) mime_type "NN"
    bigint uploaded_by_user_id "FK NN"
    datetime created_at "NN"
    datetime replaced_at
  }
  project_subscription {
    bigint id "PK"
    bigint user_id "FK NN"
    bigint project_id "FK NN"
    datetime subscribed_at "NN"
  }
  download_event {
    bigint id "PK"
    bigint user_id "FK"
    bigint apk_artifact_id "FK NN"
    bigint project_id "FK NN"
    bigint organisation_id "FK NN"
    datetime downloaded_at "NN"
    binary(16) ip
    varchar(512) user_agent
  }
  domain_event {
    bigint id "PK"
    enum type "NN"
    bigint organisation_id "FK NN"
    bigint project_id "FK NN"
    bigint project_version_id "FK"
    bigint apk_artifact_id "FK"
    json payload_json "NN"
    datetime created_at "NN"
  }
  notification {
    bigint id "PK"
    bigint user_id "FK NN"
    enum type "NN"
    varchar(255) title "NN"
    text body "NN"
    datetime read_at
    datetime created_at "NN"
  }
  project_tag {
    bigint id "PK"
    varchar(64) name "NN"
    varchar(64) slug "NN"
    datetime created_at "NN"
  }
  project_to_tag {
    bigint project_id "PK FK"
    bigint tag_id "PK FK"
  }
  oauth_client {
    varchar(64) id "PK"
    varchar(255) name "NN"
    json redirect_uris_json "NN"
    varchar(255) client_secret_hash
    boolean is_confidential "NN"
    datetime created_at "NN"
  }
  oauth_auth_code {
    varchar(96) id "PK"
    varchar(64) client_id "FK NN"
    bigint user_id "FK NN"
    varchar(1024) redirect_uri "NN"
    varchar(255) code_challenge "NN"
    varchar(16) code_challenge_method "NN"
    varchar(512) scope "NN"
    datetime expires_at "NN"
    datetime created_at "NN"
  }
  oauth_refresh_token {
    bigint id "PK"
    binary(32) token_hash "NN"
    bigint user_id "FK NN"
    varchar(64) client_id "FK NN"
    varchar(512) scope "NN"
    datetime revoked_at
    datetime expires_at "NN"
    datetime created_at "NN"
  }
  verification_code {
    bigint id "PK"
    bigint user_id "FK"
    varchar(255) email
    enum verification_type "NN"
    varchar(255) code "NN"
    datetime expires_at "NN"
    datetime created_at "NN"
    datetime used_at
  }
  contact_subject {
    bigint id "PK"
    varchar(255) label "NN"
  }
  contact_message {
    bigint id "PK"
    varchar(255) name "NN"
    varchar(255) email "NN"
    bigint subject_id "FK"
    varchar(255) other_subject
    text message "NN"
    datetime created_at "NN"
  }
```

## Valeurs des enums

- `organisation_member.role` : `ADMIN`, `DEVELOPER`, `USER`
- `project.platform` : `MOBILE`, `VR`
- `domain_event.type` : `APK_REPLACED`, `APK_CREATED`, `VERSION_CREATED`, `VERSION_DELETED`
- `notification.type` : `PROJECT_UPDATE`
- `verification_code.verification_type` : `PASSWORD_RESET`, `EMAIL_CHANGE`, `PASSWORD_CHANGE`, `CONTACT_FORM`

## Contraintes d'unicité

- `user.email` ; `organisation.slug` ; `(project.organisation_id, project.slug)` ; `(project_version.project_id, version_name)` ; `(project_subscription.user_id, project_id)` ; `project_tag.slug` et `project_tag.name` ; `oauth_refresh_token.token_hash`.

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
