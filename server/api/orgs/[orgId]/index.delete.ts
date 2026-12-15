import { eq } from 'drizzle-orm';
import { defineEventHandler, getRouterParam, createError } from 'h3';
import { requireUser } from '../../../auth/middleware';
import { getDb } from '../../../db/index';
import { organisations, organisationMembers, projects, downloadEvents, domainEvents } from '../../../db/schema';

/**
 * Suppression d'une organisation, réservée à son créateur
 * (organisations.createdByUserId), sinon 403.
 *
 * Refusée (409) tant que l'organisation contient encore des projets :
 * ils doivent d'abord être supprimés un par un par leur créateur
 * (voir server/api/projects/[projectId].delete.ts), il n'y a pas de
 * suppression en cascade des projets.
 *
 * Sinon, suppression transactionnelle de ce qui référence encore
 * l'organisation sans passer par un projet (événements de
 * téléchargement et événements métier orphelins, membres), puis de
 * l'organisation elle-même.
 */
export default defineEventHandler(async (event) => {
  const ctx = event.context.auth ?? { kind: "anonymous" as const };
  requireUser(ctx);
  const orgId = Number(getRouterParam(event, "orgId"));
  if (!Number.isFinite(orgId)) {
    throw createError({ statusCode: 400, message: "Organisation ID invalide" });
  }
  const db = await getDb();
  const [organisation] = await db.select().from(organisations).where(eq(organisations.id, orgId));
  if (!organisation) {
    throw createError({ statusCode: 404, message: "Organisation non trouvée" });
  }
  if (organisation.createdByUserId !== ctx.userId) {
    throw createError({
      statusCode: 403,
      message: "Seul le créateur de l'organisation peut la supprimer."
    });
  }
  const [existingProject] = await db.select({ id: projects.id })
    .from(projects)
    .where(eq(projects.organisationId, orgId))
    .limit(1);
  if (existingProject) {
    throw createError({
      statusCode: 409,
      message: "L'organisation contient encore des projets : supprimez-les d'abord."
    });
  }
  await db.transaction(async (tx) => {
    await tx.delete(downloadEvents).where(eq(downloadEvents.organisationId, orgId));
    await tx.delete(domainEvents).where(eq(domainEvents.organisationId, orgId));
    await tx.delete(organisationMembers).where(eq(organisationMembers.organisationId, orgId));
    await tx.delete(organisations).where(eq(organisations.id, orgId));
  });
  return { success: true };
});
