import { eq, and, inArray } from 'drizzle-orm';
import { defineEventHandler, getRouterParam, createError, getQuery } from 'h3';
import { getDb } from '../../../db/index';
import { projectTags, projects, organisations, projectToTags } from '../../../db/schema';

export default defineEventHandler(async (event) => {
  const tagSlug = getRouterParam(event, "slug");
  if (!tagSlug) {
    throw createError({ statusCode: 400, message: "Slug du tag manquant" });
  }
  const q = getQuery(event);
  const page = Math.max(1, Number(q.page ?? 1));
  const pageSize = 20;
  const offset = (page - 1) * pageSize;
  const db = await getDb();
  const tag = await db.select().from(projectTags).where(eq(projectTags.slug, tagSlug)).limit(1).then((r) => r[0]);
  if (!tag) {
    throw createError({ statusCode: 404, message: "Tag non trouvé" });
  }
  const rows = await db.select({
    id: projects.id,
    name: projects.name,
    slug: projects.slug,
    description: projects.description,
    platform: projects.platform,
    logoImageId: projects.logoImageId,
    organisationId: organisations.id,
    organisationSlug: organisations.slug,
    organisationName: organisations.name,
    createdAt: projects.createdAt
  }).from(projects).innerJoin(organisations, eq(projects.organisationId, organisations.id)).innerJoin(projectToTags, eq(projects.id, projectToTags.projectId)).where(
    and(
      eq(projects.isPublic, true),
      eq(projectToTags.tagId, tag.id)
    )
  ).limit(pageSize).offset(offset);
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
  return {
    tag: {
      id: tag.id,
      name: tag.name,
      slug: tag.slug
    },
    page,
    pageSize,
    items: projectsWithTags
  };
});
