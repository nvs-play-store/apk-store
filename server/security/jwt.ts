import fs from 'node:fs'
import path from 'node:path'
import { importPKCS8, importSPKI, jwtVerify, SignJWT, type JWTPayload, type KeyLike } from 'jose'
import { getEnv, type Env } from '../utils/env'

let _privateKey: KeyLike | null = null
let _publicKey: KeyLike | null = null

async function getKeys(): Promise<{ privateKey: KeyLike, publicKey: KeyLike, env: Env }> {
  const env = getEnv()
  const root = process.cwd()
  const privateKey = fs.readFileSync(path.join(root, env.JWT_PRIVATE_KEY_PEM), 'utf8')
  const publicKey = fs.readFileSync(path.join(root, env.JWT_PUBLIC_KEY_PEM), 'utf8')
  if (!_privateKey) {
    _privateKey = await importPKCS8(privateKey.trim(), 'EdDSA')
  }
  if (!_publicKey) {
    _publicKey = await importSPKI(publicKey.trim(), 'EdDSA')
  }
  return { privateKey: _privateKey, publicKey: _publicKey, env }
}

export interface AccessTokenClaims {
  sub: string
  sid: string
  scope: string
}

export async function signAccessToken(claims: AccessTokenClaims): Promise<string> {
  const { privateKey, env } = await getKeys()
  const now = Math.floor(Date.now() / 1000)
  return await new SignJWT({ scope: claims.scope })
    .setProtectedHeader({ alg: 'EdDSA', typ: 'JWT' })
    .setIssuer(env.JWT_ISSUER)
    .setAudience(env.JWT_AUDIENCE)
    .setSubject(claims.sub)
    .setIssuedAt(now)
    .setExpirationTime(now + env.JWT_ACCESS_TTL_SECONDS)
    .setJti(claims.sid)
    .sign(privateKey)
}

export async function verifyAccessToken(token: string): Promise<{ payload: JWTPayload }> {
  const { publicKey, env } = await getKeys()
  if (token !== '') {
    // Tolère un éventuel préfixe « Bearer » : on ne garde que le dernier segment.
    token = token.split(' ').pop() ?? token
  }
  return await jwtVerify(token, publicKey, {
    issuer: env.JWT_ISSUER,
    audience: env.JWT_AUDIENCE,
  })
}
