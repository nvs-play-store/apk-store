# apk-store — APK Store (play-private-store)

Store privé d'APKs pour développeurs : catalogue d'applications, organisations,
projets, versions et téléchargement d'APK, avec comptes utilisateurs, invitations
et emails transactionnels. Le site s'appelle **APK Store** ; le projet historique est
**play-private-store**, et ce dépôt reconstruit est **apk-store**.

## Stack

- [Nuxt 4](https://nuxt.com) (Vue 3, vue-router), preset Nitro `node-server`
- PWA via `@vite-pwa/nuxt` (manifest, service worker Workbox, icônes
  pwa/android/ios/windows11 dans `public/`)
- MySQL via [Drizzle ORM](https://orm.drizzle.team) + `mysql2`
  (schéma dans `server/db/schema.ts`, migrations dans `server/db/migrations`)
- Auth JWT avec `jose`, mots de passe hachés avec `argon2`, validation `zod`
- Upload d'APK en multipart avec `busboy`, emails avec `nodemailer` et
  `@vue-email/*`
- `@vueuse/core`, `idb` (IndexedDB côté client), `nanoid`

Le serveur lit sa configuration directement dans `process.env` via
`server/utils/env.ts` (pas de `runtimeConfig` Nuxt) : `DATABASE_URL`,
`APP_ORIGIN`, `JWT_*`, `SMTP_*`, `APK_STORAGE_ROOT`, `APK_MAX_BYTES`,
`RATE_LIMIT_*`. Voir `.env.example` pour la liste complète.

## Démarrage

Prérequis : Node.js récent et une base MySQL accessible.

```bash
# 1. Installer les dépendances (lance aussi `nuxt prepare`)
npm install

# 2. Configurer l'environnement
cp .env.example .env.local   # dev local ; .env en production
#    puis remplacer toutes les valeurs factices et renseigner
#    DATABASE_URL, SMTP_*, etc.

# 2bis. Générer la paire de clés JWT Ed25519 (jwt-dev-private.pem /
#       jwt-dev-public.pem à la racine, chemins référencés par
#       JWT_PRIVATE_KEY_PEM / JWT_PUBLIC_KEY_PEM)
npm run jwt:generate
#    refuse d'écraser des clés existantes ; pour régénérer (rotation) :
#    npm run jwt:generate -- --force
#    un dossier de sortie peut être passé en argument :
#    npm run jwt:generate -- ./secrets

# 3. Préparer la base de données
#    La migration initiale versionnée est dans server/db/migrations/
#    (0000_init.sql : création de toutes les tables, colonne
#    project.created_by_user_id incluse). Sur une base neuve :
npm run db:migrate   # applique les migrations
#    Sur la base de production existante, ne pas rejouer 0000_init
#    (les tables existent déjà) : appliquer uniquement l'ajout de colonne,
#    puis marquer la migration initiale comme déjà appliquée (une fois) :
#    ALTER TABLE project ADD COLUMN created_by_user_id BIGINT NULL,
#      ADD INDEX idx_project_created_by (created_by_user_id);
npm run db:migrate:baseline
#    Après toute évolution de server/db/schema.ts :
npm run db:generate -- --name <description>  # génère la migration suivante
npm run db:migrate                            # l'applique
#    Les migrations appliquées sont tracées dans __drizzle_migrations.
#    DATABASE_URL est lue dans .env.local (dev) ou .env (production).

# 4. Lancer en développement
npm run dev
```

Production :

```bash
npm run build
npm run start   # node --env-file=.env .output/server/index.mjs
```

Autres scripts : `npm run generate` (site statique), `npm run preview`.

## Reconstruction depuis le build

Ce dépôt n'est pas le code source d'origine : il a été **régénéré à partir de
la sortie Nitro déployée** (le build de production de l'application), faute
d'accès au dépôt source de la réécriture Nuxt/MySQL/Drizzle. Concrètement :

- les routes, composants, utilitaires serveur et le schéma ont été relus dans
  les chunks compilés (`server/chunks/**`) et réécrits en TypeScript/Vue
  lisible ; `public/` a été repris tel quel (hors `_nuxt/`, régénéré au build,
  et hors `manifest.webmanifest`/`sw.js`, régénérés par le module PWA) ;
- `package.json` est celui du build (nom `apk-store`,
  `unplugin-vue` ajouté en devDependency pour compiler les mails `.vue`
  côté serveur dans Nitro), `nuxt.config.ts` est reconstruit depuis les artefacts
  (manifest généré, `sw.js`, `appHead` du renderer SSR, runtimeConfig inline) ;
- les noms de variables et de fonctions ont été nettoyés quand la minification
  les avait rendus illisibles ; **les commentaires, les types d'origine et
  l'organisation exacte des fichiers sont perdus** et ont été réinférés au
  mieux. Des écarts de comportement par rapport à l'original restent donc
  possibles là où le build ne permettait pas de trancher.

### Correctifs intégrés à la reconstruction

1. **Bug des dates à la création de projet** : `POST /api/orgs/:id/projects`
   échouait en 500 avec `TypeError: value.toISOString is not a function` dans
   `MySqlDateTime.mapToDriverValue` (Drizzle) — une colonne `datetime` en mode
   Cause racine confirmée dans le build : `users.updated_at` et
   `projects.updated_at` utilisaient
   `.$onUpdateFn(() => sql\`CURRENT_TIMESTAMP\`)` ; à la création d'un projet
   avec logo, l'`update` du `logoImageId` dans la même transaction déclenche
   cet `$onUpdateFn`, et drizzle-orm 0.44 passe l'objet SQL à
   `mapToDriverValue`, qui appelle `value.toISOString()` dessus → crash.
   Correctif : `.$onUpdateFn(() => new Date())` sur les deux colonnes
   (les `.default(sql\`CURRENT_TIMESTAMP\`)` des `created_at` sont conservés,
   ils ne passent pas par `mapToDriverValue`).
2. **Suppression réservée au créateur** : depuis le dashboard, on ne peut
   supprimer que les organisations et projets que l'on a soi-même créés —
   jamais ceux où l'on est simple membre. Le contrôle créateur/propriétaire
   est fait côté serveur (le bouton masqué côté client n'est qu'un confort).
   La suppression d'une organisation contenant encore des projets est bloquée
   avec un **409** (pas de suppression en cascade) : il faut d'abord supprimer
   ses projets.

### Migration à prévoir

Le contrôle « créateur uniquement » suppose de savoir qui a créé chaque
projet : le schéma reconstruit ajoute **`projects.created_by_user_id`**
(nullable, indexée, renseignée à la création ; `organisations.created_by_user_id`
existait déjà). Avant déploiement, appliquer la migration sur la base :
`ALTER TABLE project ADD COLUMN created_by_user_id BIGINT NULL, ADD INDEX idx_project_created_by (created_by_user_id);`
Pour les projets existants sans créateur connu (`NULL`), seul le créateur de
l'organisation parente peut les supprimer (repli documenté dans le code).

### ⚠️ Régénérer tous les secrets

Le zip du build ayant servi à cette reconstruction contenait un fichier
`.env` et une clé privée. Ils n'ont **pas** été lus ni reproduits ici, mais
ils doivent être considérés comme compromis : avant tout redéploiement,
**régénérer la paire de clés JWT (`npm run jwt:generate -- --force`), le mot
de passe SMTP et les identifiants de la base de données**, et ne plus jamais inclure `.env` ni `*.pem` dans un
artefact partagé (le `.gitignore` de ce dépôt les exclut).
