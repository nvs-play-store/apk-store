# SPEC-04 — Projets, versions, APK

- Un projet appartient à une organisation : nom, slug, description, plateforme (`MOBILE`/`VR`), visibilité publique/privée, tags, logo et screenshots **stockés en base** (`project_image.bytes`), créateur connu (`created_by_user_id`).
- Logos affichés partout en `object-fit: contain` sur fond transparent.
- **Suppression de projet** : réservée à son créateur (repli : créateur de l'organisation pour les projets anciens sans créateur).
- Une **version** a un nom, un flag bêta (prerelease), un APK (stocké sur disque dans `storage/`, hors base) et un **changelog markdown** (100 000 caractères max).
- Changelog : éditeur WYSIWYG markdown (barre d'outils + aperçu HTML thématisé en direct) à la création et à l'édition ; rendu HTML avec le thème du site, HTML brut échappé ; **édition réservée aux ADMIN de l'organisation**.
- Téléchargements comptabilisés (événements), statistiques par projet, abonnements et notifications.
