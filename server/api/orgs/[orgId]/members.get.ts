import { eq } from 'drizzle-orm';
import { defineEventHandler, getRouterParam, createError } from 'h3';
import { requireOrgRole } from '../../../auth/rbac';
import { getDb } from '../../../db/index';
import { organisationMembers, users } from '../../../db/schema';

export default defineEventHandler(async (event) => {
  const ctx = event.context.auth ?? { kind: "anonymous" as const };
  const orgId = Number(getRouterParam(event, "orgId"));
  if (!Number.isFinite(orgId)) {
    throw createError({ statusCode: 400, message: "Organisation ID invalide" });
  }
  await requireOrgRole(ctx, orgId, ["ADMIN", "DEVELOPER"]);
  const db = await getDb();
  const members = await db.select({
    id: users.id,
    firstName: users.firstName,
    lastName: users.lastName,
    email: users.email,
    role: organisationMembers.role
  }).from(organisationMembers).innerJoin(users, eq(organisationMembers.userId, users.id)).where(eq(organisationMembers.organisationId, orgId)).execute();
  return members;
});
