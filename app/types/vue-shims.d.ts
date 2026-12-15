// Déclarations pour les imports `.vue` depuis le code TypeScript (notamment
// server/**, qui importe les templates mail de app/mails/*.vue) : `tsc` seul
// ne sait pas typer les SFC, contrairement à vue-tsc / au build Nuxt.
// Placé sous app/ car le tsconfig généré par Nuxt (.nuxt/tsconfig.json)
// inclut `../app/**/*` et `../*.d.ts`, mais pas un dossier `types/` racine.
// Les templates mail exportent aussi un `subject` nommé.
declare module '*.vue' {
  import type { Component } from 'vue'

  const component: Component
  export const subject: string
  export default component
}
