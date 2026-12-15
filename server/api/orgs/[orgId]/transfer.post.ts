import { and, count, eq } from 'drizzle-orm';
import { z } from 'zod';
import { defineEventHandler, getRouterParam, createError, readBody } from 'h3';
import { requireUser } from '../../../auth/middleware';
import { getDb } from '../../../db/index';
import { organisations, organisationMembers, users } from '../../../db/schema';

const Schema = z.object({ email: z.string().email() });

// Transférer la propriété d'une organisation à un autre utilisateur.
// Réservé au propriétaire, et interdit s'il ne possède qu'une organisation.
export default defineEventHandler(async (event) => {
  const ctx = event.context.auth ?? { kind: "anonymous" as const };
  requireUser(ctx);
  const orgId = Number(getRouterParam(event, "orgId"));
  if (!Number.isFinite(orgId)) throw createError({ statusCode: 400, message: "Paramètres invalides" });
  const body = Schema.parse(await readBody(event));
  const db = await getDb();
  const [org] = await db.select().from(organisations).where(eq(organisations.id, orgId)).limit(1);
  if (!org) throw createError({ statusCode: 404, message: "Organisation non trouvée" });
  if (org.createdByUserId !== ctx.userId) {
    throw createError({ statusCode: 403, message: "Seul le propriétaire peut transférer l'organisation." });
  }
  const [{ value: ownedCount }] = await db.select({ value: count() }).from(organisations)
    .where(eq(organisations.createdByUserId, ctx.userId));
  if (ownedCount <= 1) {
    throw createError({ statusCode: 409, message: "Vous ne possédez qu'une seule organisation : transfert impossible." });
  }
  const [target] = await db.select().from(users).where(eq(users.email, body.email)).limit(1);
  if (!target) throw createError({ statusCode: 404, message: "Utilisateur introuvable avec cet email." });
  if (target.id === ctx.userId) throw createError({ statusCode: 400, message: "Vous êtes déjà le propriétaire." });
  await db.transaction(async (tx) => {
    await tx.update(organisations).set({ createdByUserId: target.id }).where(eq(organisations.id, orgId));
    const [member] = await tx.select().from(organisationMembers)
      .where(and(eq(organisationMembers.organisationId, orgId), eq(organisationMembers.userId, target.id))).limit(1);
    if (member) {
      await tx.update(organisationMembers).set({ role: "ADMIN" })
        .where(and(eq(organisationMembers.organisationId, orgId), eq(organisationMembers.userId, target.id)));
    } else {
      await tx.insert(organisationMembers).values({ organisationId: orgId, userId: target.id, role: "ADMIN" });
    }
  });
  return { success: true, ownerId: target.id };
});
