import { eq, and } from 'drizzle-orm';
import { defineEventHandler, getRouterParam, createError } from 'h3';
import { requireUser } from '../../../../../auth/middleware';
import { requireOrgRole } from '../../../../../auth/rbac';
import { getDb } from '../../../../../db/index';
import { projects, projectVersions, apkArtifacts } from '../../../../../db/schema';
import { streamApkFromMultipart, finalizeStoredApk } from '../../../../../services/apkStorage';
import { createEventAndNotify } from '../../../../../services/notifications';

export default defineEventHandler(async (event) => {
  const ctx = event.context.auth ?? { kind: "anonymous" as const };
  requireUser(ctx);
  const projectId = Number(getRouterParam(event, "projectId"));
  const versionId = Number(getRouterParam(event, "versionId"));
  if (![projectId, versionId].every(Number.isFinite)) {
    throw createError({ statusCode: 400, message: "Paramètres invalides" });
  }
  const db = await getDb();
  const [p] = await db.select({ id: projects.id, slug: projects.slug, organisationId: projects.organisationId }).from(projects).where(eq(projects.id, projectId));
  if (!p) {
    throw createError({ statusCode: 404, message: "Projet non trouvé" });
  }
  await requireOrgRole(ctx, p.organisationId, ["ADMIN", "DEVELOPER"]);
  const [v] = await db.select({ id: projectVersions.id, currentApkArtifactId: projectVersions.currentApkArtifactId }).from(projectVersions).where(and(eq(projectVersions.id, versionId), eq(projectVersions.projectId, projectId)));
  if (!v) {
    throw createError({ statusCode: 404, message: "Version non trouvée" });
  }
  const file = await streamApkFromMultipart(event);
  const now = new Date();
  if (v.currentApkArtifactId) {
    await db.update(apkArtifacts).set({ replacedAt: now }).where(eq(apkArtifacts.id, v.currentApkArtifactId));
  }
  const [{ insertId }] = await db.insert(apkArtifacts).values({
    projectVersionId: versionId,
    filePath: "PENDING",
    fileSize: file.size,
    sha256: file.sha256,
    mimeType: file.mimeType,
    uploadedByUserId: ctx.userId
  });
  const [artifact] = await db.select().from(apkArtifacts).where(eq(apkArtifacts.id, insertId)).limit(1);
  if (!artifact) {
    throw createError({ statusCode: 500, message: "Artefact introuvable après création." });
  }
  const relPath = await finalizeStoredApk({
    organisationId: p.organisationId,
    projectId,
    versionId,
    artifactId: artifact.id,
    tmpPath: file.tmpPath
  });
  await db.update(apkArtifacts).set({ filePath: relPath }).where(eq(apkArtifacts.id, artifact.id));
  await db.update(projectVersions).set({ currentApkArtifactId: artifact.id }).where(eq(projectVersions.id, versionId));
  await createEventAndNotify({
    type: "APK_REPLACED",
    organisationId: p.organisationId,
    projectId,
    projectSlug: p.slug,
    projectVersionId: versionId,
    apkArtifactId: artifact.id,
    title: `Mise à jour APK: ${p.slug}`,
    body: `Un APK a été remplacé pour une version existante.`,
    payload: { projectId, versionId, artifactId: artifact.id }
  });
  return { artifactId: artifact.id, sha256: file.sha256.toString("hex"), size: file.size };
});
