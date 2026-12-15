import { and, eq, sql, gte, lte } from 'drizzle-orm';
import { defineEventHandler, getQuery } from 'h3';
import { requireUser } from '../../auth/middleware';
import { getDb } from '../../db/index';
import { organisationMembers, downloadEvents } from '../../db/schema';

export default defineEventHandler(async (event) => {
  const ctx = event.context.auth ?? { kind: "anonymous" as const };
  requireUser(ctx);
  const query = getQuery(event);
  const year = Number(query.year) || (new Date()).getFullYear();
  const db = await getDb();
  const myOrgIds = await db.select({ id: organisationMembers.organisationId }).from(organisationMembers).where(and(
    eq(organisationMembers.userId, ctx.userId),
    sql`${organisationMembers.role} IN ('ADMIN', 'DEVELOPER')`
  )).then((rows) => rows.map((r) => r.id));
  if (myOrgIds.length === 0) {
    return [];
  }
  const startDate = new Date(year, 0, 1);
  const endDate = new Date(year, 11, 31, 23, 59, 59);
  const stats = await db.select({
    month: sql`MONTH(${downloadEvents.downloadedAt})`,
    logged: sql`SUM(CASE WHEN ${downloadEvents.userId} IS NOT NULL THEN 1 ELSE 0 END)`,
    anonymous: sql`SUM(CASE WHEN ${downloadEvents.userId} IS NULL THEN 1 ELSE 0 END)`,
    total: sql`COUNT(*)`
  }).from(downloadEvents).where(and(
    sql`${downloadEvents.organisationId} IN (${sql.join(myOrgIds, sql`, `)})`,
    gte(downloadEvents.downloadedAt, startDate),
    lte(downloadEvents.downloadedAt, endDate)
  )).groupBy(sql`MONTH(${downloadEvents.downloadedAt})`).orderBy(sql`MONTH(${downloadEvents.downloadedAt})`);
  return stats;
});
