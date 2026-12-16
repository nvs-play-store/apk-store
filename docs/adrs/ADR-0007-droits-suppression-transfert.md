# ADR-0007 — Droits : suppression et transfert

Statut : Décidé

## Contexte

Un simple membre ne doit jamais pouvoir détruire ou s'approprier le travail d'une organisation.

## Décision

- Suppression d'organisation et de projet : **créateur uniquement** (contrôle serveur systématique, bouton masqué sinon).
- Suppression d'organisation **bloquée (409)** si elle contient encore des projets : pas de cascade.
- Transfert d'organisation : **propriétaire uniquement**, bloqué s'il ne possède qu'une seule organisation ; le nouveau propriétaire devient ADMIN, l'ancien reste membre admin.
- Modification du changelog et du logo : **ADMIN de l'organisation**.

```mermaid
flowchart TD
  A[Action sensible] --> B{Qui demande ?}
  B -->|Créateur / propriétaire| C[Suppression, transfert autorisés]
  B -->|ADMIN| D[Changelog, logo, gestion]
  B -->|DEVELOPER / USER| E[Contribution, pas de destruction]
  C --> F{Organisation avec projets ?}
  F -->|oui| G[Suppression bloquée 409]
  F -->|non| H[Suppression transactionnelle]
```

## Conséquences

- Chaque endpoint sensible revérifie le rôle côté serveur (`requireOrgRole`, contrôle créateur), jamais seulement l'UI.
