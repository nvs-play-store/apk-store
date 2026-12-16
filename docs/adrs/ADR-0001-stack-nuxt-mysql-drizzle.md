# ADR-0001 — Stack Nuxt 4 / Nitro / MySQL / Drizzle

Statut : Décidé

## Contexte

Application web SSR + API, hébergée sur Alwaysdata, base MySQL fournie par l'hébergeur.

## Décision

Nuxt 4 (Vue 3, SSR) avec Nitro en serveur Node unique (front + API `/api/*`), MySQL via Drizzle ORM et migrations Drizzle Kit versionnées, PWA via `@vite-pwa/nuxt`.

```mermaid
flowchart LR
  U[Navigateur / PWA] -->|HTTPS| N[Nuxt SSR + Nitro]
  N -->|Drizzle ORM| DB[(MySQL)]
  N -->|fichiers APK| ST[storage/ sur disque]
  N -->|SMTP| MAIL[Emails]
```

## Conséquences

- Un seul déployable Node ; les routes API vivent dans `server/api/`.
- Attention aux conflits de routes Nitro : `[param].<méthode>.ts` masque le dossier `[param]/` ; utiliser `[param]/index.<méthode>.ts`.
- Toute évolution de schéma passe par une migration versionnée.
