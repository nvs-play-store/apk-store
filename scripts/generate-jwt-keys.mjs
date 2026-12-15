#!/usr/bin/env node
/**
 * Génère une paire de clés Ed25519 pour signer les JWT (algorithme EdDSA,
 * celui attendu par server/security/jwt.ts via jose) :
 *   - jwt-private.pem : clé privée au format PKCS#8
 *   - jwt-public.pem  : clé publique au format SPKI
 *
 * Usage :
 *   npm run jwt:generate              # écrit les clés à la racine du projet
 *   npm run jwt:generate -- ./keys    # écrit les clés dans ./keys
 *   npm run jwt:generate -- --force   # écrase les clés existantes
 *
 * Par sécurité, le script refuse d'écraser des clés existantes sans --force :
 * régénérer les clés invalide tous les tokens déjà émis.
 */
import { generateKeyPairSync } from 'node:crypto'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const argumentsList = process.argv.slice(2)
const forceOverwrite = argumentsList.includes('--force')
const outputDirectoryArgument = argumentsList.find((argument) => !argument.startsWith('--'))
const outputDirectory = resolve(outputDirectoryArgument ?? process.cwd())

const privateKeyPath = join(outputDirectory, 'jwt-private.pem')
const publicKeyPath = join(outputDirectory, 'jwt-public.pem')

const existingKeyPaths = [privateKeyPath, publicKeyPath].filter((keyPath) => existsSync(keyPath))
if (existingKeyPaths.length > 0 && !forceOverwrite) {
  console.error('Des clés JWT existent déjà :')
  for (const keyPath of existingKeyPaths) {
    console.error(`  - ${keyPath}`)
  }
  console.error('Relancez avec --force pour les régénérer (les tokens existants seront invalidés).')
  process.exit(1)
}

const { privateKey, publicKey } = generateKeyPairSync('ed25519')

const privateKeyPem = privateKey.export({ type: 'pkcs8', format: 'pem' })
const publicKeyPem = publicKey.export({ type: 'spki', format: 'pem' })

mkdirSync(outputDirectory, { recursive: true })
writeFileSync(privateKeyPath, privateKeyPem, { mode: 0o600 })
writeFileSync(publicKeyPath, publicKeyPem, { mode: 0o644 })

console.log(`Clé privée écrite : ${privateKeyPath}`)
console.log(`Clé publique écrite : ${publicKeyPath}`)
console.log('Pensez à renseigner JWT_PRIVATE_KEY_PEM et JWT_PUBLIC_KEY_PEM dans votre .env')
console.log('(chemins relatifs à la racine du projet), et à ne jamais committer la clé privée.')
