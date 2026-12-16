# SPEC-03 — Organisations

- Une organisation a un nom, un slug unique (URL `/orgs/<slug>`), un créateur (propriétaire), des membres avec rôle `ADMIN`, `DEVELOPER` ou `USER`, et un **logo optionnel stocké en base** (`logo_bytes` longblob + `logo_mime_type`), défini à la création ou modifié ensuite par un ADMIN.
- Le logo s'affiche en `object-fit: contain` sur fond transparent dans l'en-tête de la page organisation et sert d'`og:image` à sa carte de partage.
- **Suppression** : réservée au créateur, jamais à un simple membre ; bloquée (409) si l'organisation contient encore des projets (pas de cascade).
- **Transfert** : propriétaire uniquement, par email du nouvel utilisateur ; bloqué (409) si le propriétaire ne possède qu'une seule organisation ; le nouveau propriétaire devient ADMIN, l'ancien reste membre admin.
- Boutons d'action dans le thème du site ; en-tête responsive (les boutons passent à la ligne en mobile).
