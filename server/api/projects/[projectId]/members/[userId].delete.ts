import { eq, and } from 'drizzle-orm';
import { defineEventHandler, getRouterParam, createError } from 'h3';
import MemberDeletedFromProject, { subject as MemberDeletedFromProjectSubject } from '../../../../../app/mails/MemberDeletedFromProject.vue';
import { getMailTemplates } from '../../../../../app/utils/emails';
import { requireOrgRole } from '../../../../auth/rbac';
import { getDb } from '../../../../db/index';
import { projects, projectSubscriptions, users } from '../../../../db/schema';
import { sendEmail } from '../../../../services/email';

export default defineEventHandler(async (event) => {
  const ctx = event.context.auth ?? { kind: "anonymous" as const };
  const projectId = Number(getRouterParam(event, "projectId"));
  const userId = Number(getRouterParam(event, "userId"));
  if (!Number.isFinite(projectId) || !Number.isFinite(userId)) {
    throw createError({ statusCode: 400, message: "Paramètres invalides" });
  }
  const db = await getDb();
  const [project] = await db.select({
    name: projects.name,
    organisationId: projects.organisationId
  }).from(projects).where(eq(projects.id, projectId));
  if (!project) {
    throw createError({ statusCode: 404, message: "Projet non trouvé" });
  }
  await requireOrgRole(ctx, project.organisationId, ["ADMIN"]);
  await db.delete(projectSubscriptions).where(and(
    eq(projectSubscriptions.projectId, projectId),
    eq(projectSubscriptions.userId, userId)
  ));
  const [user] = await db.select({ email: users.email }).from(users).where(eq(users.id, userId));
  const { html, text } = await getMailTemplates(MemberDeletedFromProject, {
    project: project?.name
  });
  await sendEmail({
    to: user?.email as string,
    subject: MemberDeletedFromProjectSubject,
    text,
    html
  });
  return { success: true };
});
