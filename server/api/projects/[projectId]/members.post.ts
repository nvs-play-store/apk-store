import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { defineEventHandler, getRouterParam, createError, readBody } from 'h3';
import ProjectSubscription, { subject as ProjectSubscriptionSubject } from '../../../../app/mails/ProjectSubscription.vue';
import { getMailTemplates } from '../../../../app/utils/emails';
import { requireOrgRole } from '../../../auth/rbac';
import { getDb } from '../../../db/index';
import { projects, projectSubscriptions, users } from '../../../db/schema';
import { sendEmail } from '../../../services/email';

const Schema = z.object({
  userId: z.number()
});

export default defineEventHandler(async (event) => {
  const ctx = event.context.auth ?? { kind: "anonymous" as const };
  const projectId = Number(getRouterParam(event, "projectId"));
  if (!Number.isFinite(projectId)) {
    throw createError({ statusCode: 400, message: "Project ID invalide" });
  }
  const db = await getDb();
  const [project] = await db.select().from(projects).where(eq(projects.id, projectId));
  if (!project) {
    throw createError({ statusCode: 404, message: "Projet non trouvé" });
  }
  await requireOrgRole(ctx, project.organisationId, ["ADMIN"]);
  const body = Schema.parse(await readBody(event));
  await db.insert(projectSubscriptions).values({
    userId: body.userId,
    projectId
  }).onDuplicateKeyUpdate({ set: { userId: body.userId } });
  const [user] = await db.select({ email: users.email }).from(users).where(eq(users.id, body.userId));
  const { html, text } = await getMailTemplates(ProjectSubscription, {
    project: project?.name
  });
  await sendEmail({
    to: user?.email as string,
    subject: ProjectSubscriptionSubject,
    text,
    html
  });
  return { success: true };
});
