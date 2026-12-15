import { and, eq } from 'drizzle-orm'
import { getDb } from '../db'
import { organisationMembers } from '../db/schema'
import { requireUser, type AuthContext } from './middleware'
import { httpError } from '../api/utils/response'

export type OrgRole = 'ADMIN' | 'DEVELOPER' | 'USER'

export async function requireOrgRole(
  ctx: AuthContext,
  organisationId: number,
  allowed: OrgRole[],
): Promise<void> {
  requireUser(ctx)
  const db = await getDb()
  const rows = await db
    .select({ role: organisationMembers.role })
    .from(organisationMembers)
    .where(and(
      eq(organisationMembers.organisationId, organisationId),
      eq(organisationMembers.userId, ctx.userId),
    ))
  const roles = new Set(rows.map((r) => r.role))
  if (!allowed.some((r) => roles.has(r))) {
    throw httpError(403, 'Forbidden')
  }
}
