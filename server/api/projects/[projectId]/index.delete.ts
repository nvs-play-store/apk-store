import { eq } from 'drizzle-orm';
import { defineEventHandler, getRouterParam, createError } from 'h3';
import { requireUser } from '../../../auth/middleware';
import { getDb } from '../../../db/index';
import { projects, organisations, downloadEvents, projectSubscriptions, domainEvents, projectVersions, apkArtifacts, projectImages, projectToTags } from '../../../db/schema';

/**
 * Suppression d'un projet, réservée à son créateur.
 *
 * Règle d'autorisation (remplace l'ancien contrôle « ADMIN de
 * l'organisation ») : seul l'utilisateur qui a créé le projet
 * (projects.createdByUserId) peut le supprimer. Pour les projets
 * antérieurs à l'ajout de cette colonne (createdByUserId = null),
 * seul le créateur de l'organisation (organisations.createdByUserId)
 * peut le supprimer. Dans tous les autres cas : 403.
 */
export default defineEventHandler(async (event) => {
  const ctx = event.context.auth ?? { kind: "anonymous" as const };
  requireUser(ctx);
  const projectId = Number(getRouterParam(event, "projectId"));
  if (!Number.isFinite(projectId)) {
    throw createError({ statusCode: 400, message: "Paramètres invalides" });
  }
  const db = await getDb();
  const [project] = await db.select().from(projects).where(eq(projects.id, projectId));
  if (!project) {
    throw createError({ statusCode: 404, message: "Projet non trouvé" });
  }
  let canDelete = project.createdByUserId !== null && project.createdByUserId === ctx.userId;
  if (project.createdByUserId === null) {
    // Projet existant sans créateur connu : repli sur le créateur de l'organisation.
    const [organisation] = await db.select({ createdByUserId: organisations.createdByUserId })
      .from(organisations)
      .where(eq(organisations.id, project.organisationId));
    canDelete = organisation?.createdByUserId === ctx.userId;
  }
  if (!canDelete) {
    throw createError({
      statusCode: 403,
      message: "Seul le créateur du projet peut le supprimer."
    });
  }
  await db.transaction(async (tx) => {
    await tx.delete(downloadEvents).where(eq(downloadEvents.projectId, projectId));
    await tx.delete(projectSubscriptions).where(eq(projectSubscriptions.projectId, projectId));
    await tx.delete(domainEvents).where(eq(domainEvents.projectId, projectId));
    // Liens projet <-> tags (absent de l'ancienne cascade).
    await tx.delete(projectToTags).where(eq(projectToTags.projectId, projectId));
    const versions = await tx.select({ id: projectVersions.id }).from(projectVersions).where(eq(projectVersions.projectId, projectId));
    const versionIds = versions.map((v) => v.id);
    if (versionIds.length > 0) {
      for (const vId of versionIds) {
        await tx.delete(apkArtifacts).where(eq(apkArtifacts.projectVersionId, vId));
      }
      await tx.delete(projectVersions).where(eq(projectVersions.projectId, projectId));
    }
    await tx.delete(projectImages).where(eq(projectImages.projectId, projectId));
    await tx.delete(projects).where(eq(projects.id, projectId));
  });
  return { success: true };
});
