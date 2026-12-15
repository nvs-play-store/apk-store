import { eq } from 'drizzle-orm'
import { getHeader, setResponseHeader, type H3Event } from 'h3'
import { getDb } from '../db'
import { users } from '../db/schema'
import { verifyAccessToken } from '../security/jwt'
import { httpError } from '../api/utils/response'

export type AuthContext =
  | { kind: 'anonymous' }
  | { kind: 'user', userId: number, scope: string, sid: string, isSuperAdmin: boolean }

declare module 'h3' {
  interface H3EventContext {
    auth: AuthContext
  }
}

export async function resolveAuth(event: H3Event): Promise<AuthContext> {
  const authz = getHeader(event, 'authorization')
  const token = authz?.toLowerCase().startsWith('bearer ') ? authz.slice(7).trim() : undefined
  if (!token) return { kind: 'anonymous' }
  try {
    const { payload } = await verifyAccessToken(token)
    const userId = Number(payload.sub)
    if (!Number.isFinite(userId)) return { kind: 'anonymous' }
    const scope = String(payload.scope ?? '')
    const sid = String(payload.jti ?? '')
    const db = await getDb()
    const [u] = await db.select({ isSuperAdmin: users.isSuperAdmin }).from(users).where(eq(users.id, userId))
    return { kind: 'user', userId, scope, sid, isSuperAdmin: u?.isSuperAdmin ?? false }
  }
  catch (err) {
    console.log(err)
    setResponseHeader(event, 'www-authenticate', 'Bearer error="invalid_token"')
    return { kind: 'anonymous' }
  }
}

export function requireUser(ctx: AuthContext): asserts ctx is Extract<AuthContext, { kind: 'user' }> {
  if (ctx.kind !== 'user') {
    throw httpError(401, 'Unauthorized')
  }
}

export function requireSuperAdmin(ctx: AuthContext): asserts ctx is Extract<AuthContext, { kind: 'user' }> {
  requireUser(ctx)
  if (!ctx.isSuperAdmin) {
    throw httpError(403, 'Forbidden')
  }
}
