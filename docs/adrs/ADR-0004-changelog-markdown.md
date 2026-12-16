# ADR-0004 — Changelog markdown + éditeur WYSIWYG

Statut : Décidé

## Contexte

Les changelogs de version doivent être riches (titres, listes, code) et lisibles dans les cartes de partage.

## Décision

Changelog stocké en **markdown** (texte, 100 000 caractères max), édité via un éditeur WYSIWYG markdown (barre d'outils + aperçu HTML en direct, thème du site), rendu en HTML thématisé à l'affichage avec le HTML brut échappé. Édition réservée aux ADMIN de l'organisation.

```mermaid
flowchart LR
  ED[Éditeur WYSIWYG markdown] -->|PATCH changelog| API[API version]
  API -->|contrôle ADMIN| DB[(project_version.changelog)]
  DB --> R[MarkdownContent : marked, HTML brut échappé]
  R --> PAGE[Fiche projet / page version]
  DB --> OG[Description Open Graph nettoyée]
```

## Conséquences

- Aucun HTML utilisateur n'est interprété tel quel (anti-XSS par échappement).
- La description Open Graph de la page version dérive du changelog nettoyé.
