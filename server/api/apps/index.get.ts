import { eq, and, like, inArray } from 'drizzle-orm';
import { defineEventHandler, getQuery } from 'h3';
import { getDb } from '../../db/index';
import { projects, organisations, projectToTags, projectTags } from '../../db/schema';

export default defineEventHandler(async (event) => {
  const q = getQuery(event);
  const query = typeof q.query === "string" ? q.query.trim() : "";
  const tagFilter = typeof q.tag === "string" ? q.tag.trim() : "";
  const page = Math.max(1, Number(q.page ?? 1));
  const pageSize = 20;
  const offset = (page - 1) * pageSize;
  const db = await getDb();
  let baseWhere = eq(projects.isPublic, true);
  if (query) {
    baseWhere = and(baseWhere, like(projects.name, `%${query}%`))!;
  }
  let queryBuilder = db.select({
    id: projects.id,
    name: projects.name,
    slug: projects.slug,
    description: projects.description,
    platform: projects.platform,
    logoImageId: projects.logoImageId,
    organisationId: organisations.id,
    organisationSlug: organisations.slug,
    organisationName: organisations.name,
    createdByUserId: projects.createdByUserId,
    createdAt: projects.createdAt
  }).from(projects).innerJoin(organisations, eq(projects.organisationId, organisations.id));
  if (tagFilter) {
    queryBuilder = queryBuilder.innerJoin(projectToTags, eq(projects.id, projectToTags.projectId)).innerJoin(projectTags, eq(projectToTags.tagId, projectTags.id));
    baseWhere = and(baseWhere, eq(projectTags.slug, tagFilter))!;
  }
  const rows = await queryBuilder.where(baseWhere).limit(pageSize).offset(offset);
  const projectIds = rows.map((r) => r.id);
  let projectsWithTags = rows.map((r) => ({ ...r, tags: [] as { id: number; name: string; slug: string }[] }));
  if (projectIds.length > 0) {
    const allTags = await db.select({
      projectId: projectToTags.projectId,
      id: projectTags.id,
      name: projectTags.name,
      slug: projectTags.slug
    }).from(projectTags).innerJoin(projectToTags, eq(projectTags.id, projectToTags.tagId)).where(inArray(projectToTags.projectId, projectIds));
    projectsWithTags = rows.map((r) => ({
      ...r,
      tags: allTags.filter((t) => t.projectId === r.id).map((t) => ({ id: t.id, name: t.name, slug: t.slug }))
    }));
  }
  return { page, pageSize, items: projectsWithTags };
});
