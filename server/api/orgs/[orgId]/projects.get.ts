import { eq } from 'drizzle-orm';
import { defineEventHandler, getRouterParam, createError } from 'h3';
import { requireOrgRole } from '../../../auth/rbac';
import { getDb } from '../../../db/index';
import { projects } from '../../../db/schema';

export default defineEventHandler(async (event) => {
  const ctx = event.context.auth ?? { kind: "anonymous" as const };
  const orgId = Number(getRouterParam(event, "orgId"));
  if (!Number.isFinite(orgId)) {
    throw createError({ statusCode: 400, message: "Organisation ID invalide" });
  }
  await requireOrgRole(ctx, orgId, ["ADMIN", "DEVELOPER", "USER"]);
  const db = await getDb();
  const rows = await db.select({
    id: projects.id,
    name: projects.name,
    slug: projects.slug,
    // Pour le dashboard : bouton « Supprimer » réservé au créateur du projet
    // (ou, pour les projets antérieurs sans créateur, au créateur de l'organisation).
    createdByUserId: projects.createdByUserId
  }).from(projects).where(eq(projects.organisationId, orgId));
  const currentUserId = ctx.kind === "user" ? ctx.userId : null;
  return rows.map((project) => ({
    ...project,
    isCreator: project.createdByUserId !== null && project.createdByUserId === currentUserId
  }));
});
