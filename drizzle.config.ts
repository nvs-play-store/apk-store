import { defineConfig } from 'drizzle-kit'

// Reconstruction depuis le build Nitro (voir README.md).
// La connexion vient de DATABASE_URL, lue directement dans process.env
// comme le fait le code serveur (server/utils/env.ts) ; aucune valeur
// réelle ne doit être écrite ici.
export default defineConfig({
  dialect: 'mysql',
  schema: './server/db/schema.ts',
  out: './server/db/migrations',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
})
