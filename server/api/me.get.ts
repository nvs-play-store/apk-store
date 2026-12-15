import { eq } from 'drizzle-orm';
import { defineEventHandler } from 'h3';
import { requireUser } from '../auth/middleware';
import { getDb } from '../db/index';
import { users, organisationMembers, organisations } from '../db/schema';

export default defineEventHandler(async (event) => {
  const ctx = event.context.auth ?? { kind: "anonymous" as const };
  requireUser(ctx);
  const db = await getDb();
  const [u] = await db.select({
    id: users.id,
    firstName: users.firstName,
    lastName: users.lastName,
    email: users.email,
    mustChangePassword: users.mustChangePassword,
    isSuperAdmin: users.isSuperAdmin
  }).from(users).where(eq(users.id, ctx.userId));
  if (!u) {
    event.node.res.statusCode = 404;
    return null;
  }
  const orgs = await db.select({
    id: organisations.id,
    name: organisations.name,
    slug: organisations.slug,
    role: organisationMembers.role,
    createdByUserId: organisations.createdByUserId
  }).from(organisationMembers).innerJoin(organisations, eq(organisationMembers.organisationId, organisations.id)).where(eq(organisationMembers.userId, ctx.userId));
  return { ...u, organisations: orgs.map((org) => ({ ...org, isCreator: org.createdByUserId === ctx.userId })) };
});
