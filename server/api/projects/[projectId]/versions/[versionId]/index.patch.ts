import { and, eq } from 'drizzle-orm';
import { z } from 'zod';
import { defineEventHandler, getRouterParam, createError, readBody } from 'h3';
import { requireUser } from '../../../../../auth/middleware';
import { requireOrgRole } from '../../../../../auth/rbac';
import { getDb } from '../../../../../db/index';
import { projects, projectVersions } from '../../../../../db/schema';

const Schema = z.object({ changelog: z.string().max(100000).nullable() });

// Modifier le changelog d'une version : réservé aux ADMIN de l'organisation.
export default defineEventHandler(async (event) => {
  const ctx = event.context.auth ?? { kind: "anonymous" as const };
  requireUser(ctx);
  const projectId = Number(getRouterParam(event, "projectId"));
  const versionId = Number(getRouterParam(event, "versionId"));
  if (![projectId, versionId].every(Number.isFinite)) {
    throw createError({ statusCode: 400, message: "Paramètres invalides" });
  }
  const body = Schema.parse(await readBody(event));
  const db = await getDb();
  const [project] = await db.select().from(projects).where(eq(projects.id, projectId)).limit(1);
  if (!project) throw createError({ statusCode: 404, message: "Projet non trouvé" });
  await requireOrgRole(ctx, project.organisationId, ["ADMIN"]);
  const [version] = await db.select().from(projectVersions)
    .where(and(eq(projectVersions.id, versionId), eq(projectVersions.projectId, projectId))).limit(1);
  if (!version) throw createError({ statusCode: 404, message: "Version non trouvée" });
  await db.update(projectVersions).set({ changelog: body.changelog }).where(eq(projectVersions.id, versionId));
  return { success: true, changelog: body.changelog };
});
