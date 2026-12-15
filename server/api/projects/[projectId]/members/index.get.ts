import { eq } from 'drizzle-orm';
import { defineEventHandler, getRouterParam, createError } from 'h3';
import { requireOrgRole } from '../../../../auth/rbac';
import { getDb } from '../../../../db/index';
import { projects, users, projectSubscriptions } from '../../../../db/schema';

export default defineEventHandler(async (event) => {
  const ctx = event.context.auth ?? { kind: "anonymous" as const };
  const projectId = Number(getRouterParam(event, "projectId"));
  if (!Number.isFinite(projectId)) {
    throw createError({ statusCode: 400, message: "Project ID invalide" });
  }
  const db = await getDb();
  const [project] = await db.select({ organisationId: projects.organisationId }).from(projects).where(eq(projects.id, projectId));
  if (!project) {
    throw createError({ statusCode: 404, message: "Projet non trouvé" });
  }
  await requireOrgRole(ctx, project.organisationId, ["ADMIN", "DEVELOPER"]);
  return await db.select({
    id: users.id,
    firstName: users.firstName,
    lastName: users.lastName,
    email: users.email
  }).from(projectSubscriptions).innerJoin(users, eq(projectSubscriptions.userId, users.id)).where(eq(projectSubscriptions.projectId, projectId)).execute();
});
