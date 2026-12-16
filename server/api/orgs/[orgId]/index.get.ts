import { eq, and } from 'drizzle-orm';
import { defineEventHandler, getRouterParam, createError } from 'h3';
import { resolveAuth } from '../../../auth/middleware';
import { getDb } from '../../../db/index';
import { organisations, users, organisationMembers, projects } from '../../../db/schema';

export default defineEventHandler(async (event) => {
  // [orgId] et [orgSlug] coexistent au même niveau : le routeur peut
  // exposer le paramètre sous l'autre nom.
  const orgSlug = getRouterParam(event, "orgSlug") ?? getRouterParam(event, "orgId");
  if (!orgSlug) {
    throw createError({ statusCode: 400, statusMessage: "Missing orgSlug" });
  }
  const auth = await resolveAuth(event);
  const db = await getDb();
  const [org] = await db.select({
    id: organisations.id,
    name: organisations.name,
    slug: organisations.slug,
    createdByUserId: organisations.createdByUserId,
    createdAt: organisations.createdAt,
    logoMimeType: organisations.logoMimeType
  }).from(organisations).where(eq(organisations.slug, orgSlug)).limit(1);
  if (!org) {
    throw createError({ statusCode: 404, statusMessage: "Organisation not found" });
  }
  const admins = await db.select({
    id: users.id,
    firstName: users.firstName,
    lastName: users.lastName,
    email: users.email
  }).from(organisationMembers).innerJoin(users, eq(organisationMembers.userId, users.id)).where(
    and(
      eq(organisationMembers.organisationId, org.id),
      eq(organisationMembers.role, "ADMIN")
    )
  );
  let isMember = false;
  if (auth.kind === "user") {
    const [member] = await db.select().from(organisationMembers).where(
      and(
        eq(organisationMembers.organisationId, org.id),
        eq(organisationMembers.userId, auth.userId)
      )
    ).limit(1);
    isMember = !!member;
  }
  const projectsQuery = db.select({
    id: projects.id,
    name: projects.name,
    slug: projects.slug,
    description: projects.description,
    isPublic: projects.isPublic,
    createdByUserId: projects.createdByUserId,
    logoImageId: projects.logoImageId
  }).from(projects).where(
    and(
      eq(projects.organisationId, org.id),
      isMember ? void 0 : eq(projects.isPublic, true)
    )
  );
  const orgProjects = await projectsQuery;
  // Suppression réservée au créateur (repli créateur de l'organisation pour
  // les projets existants sans créateur connu), comme côté DELETE.
  const currentUserId = auth.kind === "user" ? auth.userId : null;
  return {
    ...org,
    hasLogo: !!org.logoMimeType,
    isCreator: currentUserId !== null && org.createdByUserId === currentUserId,
    admins,
    projects: orgProjects.map((project) => ({
      ...project,
      isCreator: currentUserId !== null && (
        project.createdByUserId === currentUserId
        || (project.createdByUserId == null && org.createdByUserId === currentUserId)
      )
    })),
    isMember
  };
});
