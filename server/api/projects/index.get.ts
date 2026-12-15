import { eq } from 'drizzle-orm';
import { defineEventHandler } from 'h3';
import { getDb } from '../../db/index';
import { projects, organisations } from '../../db/schema';

export default defineEventHandler(async () => {
  const db = await getDb();
  return await db.select({
    id: projects.id,
    name: projects.name,
    slug: projects.slug,
    description: projects.description,
    platform: projects.platform,
    isPublic: projects.isPublic,
    logoImageId: projects.logoImageId,
    organisationId: organisations.id,
    organisationSlug: organisations.slug,
    organisationName: organisations.name,
    createdByUserId: projects.createdByUserId,
    createdAt: projects.createdAt,
    updatedAt: projects.updatedAt
  }).from(projects).innerJoin(organisations, eq(projects.organisationId, organisations.id)).orderBy(projects.name);
});
