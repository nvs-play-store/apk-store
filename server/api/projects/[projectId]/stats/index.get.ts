import { eq, sql, and, gte, lte } from 'drizzle-orm';
import { defineEventHandler, getRouterParam, getQuery, createError } from 'h3';
import { requireUser } from '../../../../auth/middleware';
import { requireOrgRole } from '../../../../auth/rbac';
import { getDb } from '../../../../db/index';
import { projects, downloadEvents } from '../../../../db/schema';

export default defineEventHandler(async (event) => {
  const ctx = event.context.auth ?? { kind: "anonymous" as const };
  requireUser(ctx);
  const projectId = Number(getRouterParam(event, "projectId"));
  const query = getQuery(event);
  const year = Number(query.year) || (new Date()).getFullYear();
  if (!Number.isFinite(projectId)) {
    throw createError({ statusCode: 400, message: "ID de projet invalide" });
  }
  const db = await getDb();
  const [project] = await db.select({ organisationId: projects.organisationId }).from(projects).where(eq(projects.id, projectId));
  if (!project) {
    throw createError({ statusCode: 404, message: "Projet non trouvé" });
  }
  await requireOrgRole(ctx, project.organisationId, ["ADMIN", "DEVELOPER"]);
  const startDate = new Date(year, 0, 1);
  const endDate = new Date(year, 11, 31, 23, 59, 59);
  return await db.select({
    month: sql`MONTH(${downloadEvents.downloadedAt})`,
    logged: sql`SUM(CASE WHEN ${downloadEvents.userId} IS NOT NULL THEN 1 ELSE 0 END)`,
    anonymous: sql`SUM(CASE WHEN ${downloadEvents.userId} IS NULL THEN 1 ELSE 0 END)`,
    total: sql`COUNT(*)`
  }).from(downloadEvents).where(and(
    eq(downloadEvents.projectId, projectId),
    gte(downloadEvents.downloadedAt, startDate),
    lte(downloadEvents.downloadedAt, endDate)
  )).groupBy(sql`MONTH(${downloadEvents.downloadedAt})`).orderBy(sql`MONTH(${downloadEvents.downloadedAt})`);
});
