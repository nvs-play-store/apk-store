import { eq, and, desc } from 'drizzle-orm';
import { defineEventHandler, getRouterParam, createError } from 'h3';
import { requireUser } from '../../../../auth/middleware';
import { requireOrgRole } from '../../../../auth/rbac';
import { getDb } from '../../../../db/index';
import { projects, projectVersions, apkArtifacts, downloadEvents } from '../../../../db/schema';
import { deleteStoredApk } from '../../../../services/apkStorage';
import { createEventAndNotify } from '../../../../services/notifications';

export default defineEventHandler(async (event) => {
  const ctx = event.context.auth ?? { kind: "anonymous" as const };
  requireUser(ctx);
  const projectId = Number(getRouterParam(event, "projectId"));
  const versionId = Number(getRouterParam(event, "versionId"));
  if (![projectId, versionId].every(Number.isFinite)) {
    throw createError({ statusCode: 400, message: "Paramètres invalides" });
  }
  const db = await getDb();
  const [project] = await db.select().from(projects).where(eq(projects.id, projectId)).limit(1);
  if (!project) {
    throw createError({ statusCode: 404, message: "Projet non trouvé" });
  }
  await requireOrgRole(ctx, project.organisationId, ["ADMIN", "DEVELOPER"]);
  const [versionToDelete] = await db.select().from(projectVersions).where(and(eq(projectVersions.id, versionId), eq(projectVersions.projectId, projectId))).limit(1);
  if (!versionToDelete) {
    throw createError({ statusCode: 404, message: "Version non trouvée" });
  }
  const [latestVersion] = await db.select().from(projectVersions).where(eq(projectVersions.projectId, projectId)).orderBy(desc(projectVersions.createdAt), desc(projectVersions.id)).limit(1);
  if (latestVersion?.id !== versionToDelete.id) {
    throw createError({ statusCode: 400, message: "Seule la dernière version créée peut être supprimée." });
  }
  const artifacts = await db.select().from(apkArtifacts).where(eq(apkArtifacts.projectVersionId, versionId));
  await db.transaction(async (tx) => {
    for (const artifact of artifacts) {
      await tx.delete(downloadEvents).where(eq(downloadEvents.apkArtifactId, artifact.id));
    }
    await tx.delete(apkArtifacts).where(eq(apkArtifacts.projectVersionId, versionId));
    await tx.delete(projectVersions).where(eq(projectVersions.id, versionId));
  });
  for (const artifact of artifacts) {
    if (artifact.filePath && artifact.filePath !== "PENDING") {
      await deleteStoredApk(artifact.filePath);
    }
  }
  await createEventAndNotify({
    type: "VERSION_DELETED",
    organisationId: project.organisationId,
    projectId: project.id,
    projectSlug: project.slug,
    title: `Version supprimée : ${project.name} ${versionToDelete.versionName}`,
    body: `La version ${versionToDelete.versionName} du projet ${project.name} a été supprimée.`,
    payload: { versionId: versionToDelete.id, versionName: versionToDelete.versionName }
  });
  return { success: true };
});
