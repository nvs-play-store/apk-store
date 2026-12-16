# AGENTS.md — APK Store

## Règle documentation (obligatoire)

À **chaque nouvelle demande** (fonctionnalité, correctif, changement de comportement, de données, d'API, d'interface ou de déploiement) :

1. **Vérifier** si les specs (`docs/specs/`) et les ADR (`docs/adrs/`) sont à jour par rapport à la demande et au code.
2. **Les mettre à jour si nécessaire**, dans le même changement que le code : nouvelle spec ou spec amendée, nouvel ADR si une décision d'architecture est prise ou modifiée, diagrammes Mermaid corrigés si la structure de données ou les flux changent.
3. Ne jamais livrer un changement de comportement sans sa documentation à jour. Si la demande contredit une spec ou un ADR existant, le signaler et mettre à jour le document concerné (un ADR remplacé passe en statut « Remplacé par ADR-XXXX », on ne réécrit pas l'historique en silence).

## Conventions du projet

- Stack : Nuxt 4 (SSR), Nitro, MySQL + Drizzle ORM, JWT EdDSA (jose), PWA.
- Les images (logos/screenshots de projet, logos d'organisation) sont stockées **en base de données** (longblob), jamais sur le disque du serveur : le déploiement supprime et recrée tout le dossier du site sauf les 2 fichiers `.pem` et `storage/`/`uploads/` (APK).
- Logos affichés en `object-fit: contain` sur fond **transparent** (jamais `cover`, jamais fond blanc).
- Changelog des versions : markdown, éditeur WYSIWYG markdown, rendu HTML thématisé, HTML brut échappé.
- Suppression d'organisation/projet : réservée au créateur, jamais à un simple membre ; suppression d'organisation bloquée (409) si elle contient encore des projets.
- Transfert d'organisation : propriétaire uniquement, bloqué s'il ne possède qu'une seule organisation.
- Modification du changelog : ADMIN de l'organisation uniquement.
- Métadonnées/Open Graph : données chargées côté serveur (jamais `server: false` sur les données utilisées dans les titres), `og:image` en URL absolue, titre projet « Nom par Organisation - APK Store ».
- Migrations : `npm run db:generate` après tout changement de schéma, migrations appliquées avant déploiement, échec = déploiement bloqué.
- Déploiement : contenu de `.output` à la racine du dossier du site, au même niveau que les `.pem` et le `.env`.
- Attention aux conflits de routes Nitro : un fichier `[param].<méthode>.ts` coexistant avec un dossier `[param]/` masque les sous-routes ; utiliser `[param]/index.<méthode>.ts`.
- Les appels front authentifiés envoient explicitement l'en-tête `Authorization: Bearer …` (avec `ensureAccessToken()` pour rafraîchir un token expiré) ; ne pas compter sur un plugin global.
