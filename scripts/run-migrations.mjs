#!/usr/bin/env node
/**
 * Système de migrations de la base de données (Drizzle ORM + MySQL).
 *
 * Les migrations versionnées vivent dans server/db/migrations/
 * (fichiers SQL numérotés + meta/_journal.json + snapshots).
 * Elles sont générées depuis server/db/schema.ts avec :
 *   npm run db:generate -- --name <description>
 *
 * Usage :
 *   npm run db:migrate            applique les migrations en attente
 *   npm run db:migrate:baseline   marque les migrations existantes comme
 *                                 déjà appliquées, sans exécuter leur SQL
 *                                 (base de production créée avant l'arrivée
 *                                 du système de migrations : appliquer
 *                                 d'abord à la main les écarts de schéma,
 *                                 puis lancer le baseline une seule fois)
 *
 * La connexion vient de DATABASE_URL, lue dans .env.local puis .env
 * si ces fichiers existent (les variables déjà présentes dans
 * l'environnement ont priorité).
 * Les migrations appliquées sont tracées dans la table
 * __drizzle_migrations (hash SHA-256 du fichier + date du journal),
 * au même format que le migrator officiel de Drizzle.
 */
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { drizzle } from 'drizzle-orm/mysql2'
import { migrate } from 'drizzle-orm/mysql2/migrator'
import mysql from 'mysql2/promise'

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const migrationsFolder = join(projectRoot, 'server/db/migrations')
const baselineMode = process.argv.includes('--baseline')

for (const envFileName of ['.env.local', '.env']) {
  const envFilePath = join(projectRoot, envFileName)
  if (existsSync(envFilePath)) {
    process.loadEnvFile(envFilePath)
  }
}

const databaseUrl = process.env.DATABASE_URL
if (!databaseUrl) {
  console.error('DATABASE_URL manquante : renseignez-la dans .env.local (dev) ou .env (production).')
  process.exit(1)
}

let connection
try {
  connection = await mysql.createConnection({ uri: databaseUrl, multipleStatements: true })

  if (baselineMode) {
    await markExistingMigrationsAsApplied(connection)
  } else {
    const database = drizzle(connection)
    await migrate(database, { migrationsFolder })
    console.log('Migrations à jour : toutes les migrations en attente ont été appliquées.')
  }
} catch (error) {
  console.error(`Échec des migrations : ${error.code ?? error.message ?? error}`)
  console.error('Vérifiez que MySQL est démarré et que DATABASE_URL est correcte.')
  process.exitCode = 1
} finally {
  await connection?.end()
}

/**
 * Enregistre chaque migration du journal dans __drizzle_migrations
 * sans exécuter son SQL, pour les bases créées avant les migrations.
 */
async function markExistingMigrationsAsApplied(connection) {
  const journalPath = join(migrationsFolder, 'meta/_journal.json')
  const journal = JSON.parse(readFileSync(journalPath, 'utf8'))

  await connection.query(`
    CREATE TABLE IF NOT EXISTS \`__drizzle_migrations\` (
      id serial PRIMARY KEY,
      hash text NOT NULL,
      created_at bigint
    )
  `)

  for (const journalEntry of journal.entries) {
    const migrationSql = readFileSync(join(migrationsFolder, `${journalEntry.tag}.sql`), 'utf8')
    const migrationHash = createHash('sha256').update(migrationSql).digest('hex')

    const [existingRows] = await connection.query(
      'SELECT id FROM `__drizzle_migrations` WHERE hash = ?',
      [migrationHash],
    )
    if (existingRows.length > 0) {
      console.log(`Déjà marquée comme appliquée : ${journalEntry.tag}`)
      continue
    }

    await connection.query(
      'INSERT INTO `__drizzle_migrations` (`hash`, `created_at`) VALUES (?, ?)',
      [migrationHash, journalEntry.when],
    )
    console.log(`Marquée comme appliquée (SQL non exécuté) : ${journalEntry.tag}`)
  }
}
