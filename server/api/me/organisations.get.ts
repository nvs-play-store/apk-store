import { eq } from 'drizzle-orm';
import { defineEventHandler } from 'h3';
import { requireUser } from '../../auth/middleware';
import { getDb } from '../../db/index';
import { organisationMembers, organisations } from '../../db/schema';

export default defineEventHandler(async (event) => {
  const ctx = event.context.auth ?? { kind: "anonymous" as const };
  requireUser(ctx);
  const db = await getDb();
  const rows = await db.select({
    id: organisations.id,
    name: organisations.name,
    slug: organisations.slug,
    role: organisationMembers.role,
    // Pour le dashboard : bouton « Supprimer l'organisation » réservé au créateur.
    createdByUserId: organisations.createdByUserId
  }).from(organisations).innerJoin(
    organisationMembers,
    eq(organisations.id, organisationMembers.organisationId)
  ).where(eq(organisationMembers.userId, ctx.userId));
  return rows.map((org) => ({ ...org, isCreator: org.createdByUserId === ctx.userId }));
});
