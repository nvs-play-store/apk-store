# SPEC-01 — Vue d'ensemble

APK Store (`apk-store.nicolas-choquet.fr`) est un store privé d'applications Android pour développeurs : des organisations publient des projets, chaque projet a des versions avec changelog markdown et un APK téléchargeable, le catalogue public permet de découvrir et télécharger les applications.

## Acteurs

- **Visiteur** : parcourt le catalogue, les organisations, les projets et versions publics, télécharge les APK publics.
- **Utilisateur** : compte personnel, membre d'organisations avec un rôle.
- **ADMIN d'organisation** : gère projets, versions, changelogs, logo, membres.
- **Propriétaire d'organisation** : créateur ; seul à pouvoir supprimer ou transférer l'organisation.
- **Super-admin** : administration globale du site.

## Principes

- Images stockées en base de données (voir ADR-0002).
- Changelogs en markdown (voir ADR-0004).
- Partage social soigné : Open Graph complet sur les pages publiques (voir SPEC-05).
