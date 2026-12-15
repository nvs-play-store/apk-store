import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { defineEventHandler, getRouterParam, createError, readBody } from 'h3';
import { requireUser } from '../../../../auth/middleware';
import { requireOrgRole } from '../../../../auth/rbac';
import { getDb } from '../../../../db/index';
import { projects, projectVersions } from '../../../../db/schema';
import { createEventAndNotify } from '../../../../services/notifications';

const Schema = z.object({
  versionName: z.string().min(1).max(64),
  changelog: z.string().max(10000).optional().nullable(),
  isPrerelease: z.boolean().default(false)
});

export default defineEventHandler(async (event) => {
  const ctx = event.context.auth ?? { kind: "anonymous" as const };
  requireUser(ctx);
  const projectId = Number(getRouterParam(event, "projectId"));
  if (!Number.isFinite(projectId)) {
    throw createError({ statusCode: 400, message: "ID de projet invalide" });
  }
  const db = await getDb();
  const project = await db.select().from(projects).where(eq(projects.id, projectId)).limit(1).then((r) => r[0]);
  if (!project) {
    throw createError({ statusCode: 404, message: "Projet non trouvé" });
  }
  await requireOrgRole(ctx, project.organisationId, ["ADMIN", "DEVELOPER"]);
  const body = Schema.parse(await readBody(event));
  const [{ insertId }] = await db.insert(projectVersions).values({
    projectId,
    versionName: body.versionName,
    changelog: body.changelog,
    isPrerelease: body.isPrerelease
  });
  const [version] = await db.select().from(projectVersions).where(eq(projectVersions.id, insertId)).limit(1);
  await createEventAndNotify({
    type: "VERSION_CREATED",
    organisationId: project.organisationId,
    projectId: project.id,
    projectSlug: project.slug,
    projectVersionId: version?.id,
    title: `Nouvelle version${version?.isPrerelease ? " Bêta" : ""} : ${project.name} ${version?.versionName}`,
    body: version?.changelog || `Une nouvelle version ${version?.versionName} est disponible.`,
    payload: { versionId: version?.id, versionName: version?.versionName, isPrerelease: version?.isPrerelease }
  });
  return version;
});
