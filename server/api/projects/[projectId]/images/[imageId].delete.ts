import { eq, and } from 'drizzle-orm';
import { defineEventHandler, getRouterParam, createError } from 'h3';
import { requireUser } from '../../../../auth/middleware';
import { requireOrgRole } from '../../../../auth/rbac';
import { getDb } from '../../../../db/index';
import { projects, projectImages } from '../../../../db/schema';

export default defineEventHandler(async (event) => {
  const ctx = event.context.auth ?? { kind: "anonymous" as const };
  requireUser(ctx);
  const projectId = Number(getRouterParam(event, "projectId"));
  const imageId = Number(getRouterParam(event, "imageId"));
  if (!Number.isFinite(projectId) || !Number.isFinite(imageId)) {
    throw createError({ statusCode: 400, message: "Paramètres invalides" });
  }
  const db = await getDb();
  const [project] = await db.select().from(projects).where(eq(projects.id, projectId));
  if (!project) {
    throw createError({ statusCode: 404, message: "Projet non trouvé" });
  }
  await requireOrgRole(ctx, project.organisationId, ["ADMIN", "DEVELOPER"]);
  const [image] = await db.select().from(projectImages).where(and(
    eq(projectImages.id, imageId),
    eq(projectImages.projectId, projectId)
  )).limit(1);
  if (!image) {
    throw createError({ statusCode: 404, message: "Image non trouvée" });
  }
  await db.transaction(async (tx) => {
    if (project.logoImageId === imageId) {
      await tx.update(projects).set({ logoImageId: null, updatedAt: new Date() }).where(eq(projects.id, projectId));
    }
    await tx.delete(projectImages).where(eq(projectImages.id, imageId));
  });
  return { success: true };
});
