import { count, eq, desc, sql } from 'drizzle-orm';
import { defineEventHandler } from 'h3';
import { requireSuperAdmin } from '../../auth/middleware';
import { getDb } from '../../db/index';
import { downloadEvents, organisations, projects, projectVersions, apkArtifacts } from '../../db/schema';

export default defineEventHandler(async (event) => {
  const ctx = event.context.auth ?? { kind: "anonymous" as const };
  requireSuperAdmin(ctx);
  const db = await getDb();
  const [totalRes] = await db.select({ total: count() }).from(downloadEvents);
  const totalDownloads = totalRes?.total || 0;
  const orgsStats = await db.select({
    id: organisations.id,
    name: organisations.name,
    slug: organisations.slug,
    downloads: count(downloadEvents.id).as("downloads")
  }).from(organisations).leftJoin(downloadEvents, eq(organisations.id, downloadEvents.organisationId)).groupBy(organisations.id).orderBy(desc(sql`downloads`));
  const projectsStats = await db.select({
    id: projects.id,
    name: projects.name,
    slug: projects.slug,
    organisationId: projects.organisationId,
    downloads: count(downloadEvents.id).as("downloads")
  }).from(projects).leftJoin(downloadEvents, eq(projects.id, downloadEvents.projectId)).groupBy(projects.id).orderBy(desc(sql`downloads`));
  const versionsStats = await db.select({
    id: projectVersions.id,
    name: projectVersions.versionName,
    projectId: projectVersions.projectId,
    downloads: count(downloadEvents.id),
    isPrerelease: projectVersions.isPrerelease,
    createdAt: projectVersions.createdAt
  }).from(projectVersions).leftJoin(apkArtifacts, eq(projectVersions.id, apkArtifacts.projectVersionId)).leftJoin(downloadEvents, eq(apkArtifacts.id, downloadEvents.apkArtifactId)).groupBy(projectVersions.id).orderBy(projectVersions.projectId, projectVersions.createdAt);
  const organisationsList = orgsStats.map((org) => {
    const orgProjects = projectsStats.filter((p) => p.organisationId === org.id).map((p) => {
      const projectVersions2 = versionsStats.filter((v) => v.projectId === p.id).map((v) => ({
        id: v.id,
        name: v.name,
        downloads: v.downloads,
        isPrerelease: v.isPrerelease,
        createdAt: v.createdAt
      }));
      return {
        id: p.id,
        name: p.name,
        slug: p.slug,
        downloads: p.downloads,
        versions: projectVersions2
      };
    });
    return {
      id: org.id,
      name: org.name,
      slug: org.slug,
      downloads: org.downloads,
      projects: orgProjects
    };
  });
  return {
    totalDownloads,
    organisations: organisationsList
  };
});
