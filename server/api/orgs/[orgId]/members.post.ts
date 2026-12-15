import { z } from 'zod';
import { eq, and } from 'drizzle-orm';
import { defineEventHandler, getRouterParam, createError, readBody } from 'h3';
import ProjectSubscription, { subject as ProjectSubscriptionSubject } from '../../../../app/mails/ProjectSubscription.vue';
import RegistrationConfirmation, { subject as RegistrationConfirmationSubject } from '../../../../app/mails/RegistrationConfirmation.vue';
import RoleChanged, { subject as RoleChangedSubject } from '../../../../app/mails/RoleChanged.vue';
import { getMailTemplates } from '../../../../app/utils/emails';
import { requireOrgRole } from '../../../auth/rbac';
import { getDb } from '../../../db/index';
import { users, organisationMembers, organisations, projectSubscriptions, projects } from '../../../db/schema';
import { hashPassword } from '../../../security/password';
import { sendEmail } from '../../../services/email';

const Schema = z.object({
  email: z.string().email(),
  firstName: z.string().min(2).max(255),
  lastName: z.string().min(2).max(255),
  role: z.enum(["ADMIN", "DEVELOPER", "USER"]),
  projectId: z.number().optional().nullable()
});

export default defineEventHandler(async (event) => {
  const ctx = event.context.auth ?? { kind: "anonymous" as const };
  const orgId = Number(getRouterParam(event, "orgId"));
  if (!Number.isFinite(orgId)) {
    throw createError({ statusCode: 400, message: "Organisation ID invalide" });
  }
  await requireOrgRole(ctx, orgId, ["ADMIN"]);
  const body = Schema.parse(await readBody(event));
  const db = await getDb();
  let userId: number;
  const [existingUser] = await db.select().from(users).where(eq(users.email, body.email));
  if (existingUser) {
    userId = existingUser.id;
  } else {
    const tempPassword = await hashPassword("Welcome123!");
    const [{ insertId }] = await db.insert(users).values({
      email: body.email,
      firstName: body.firstName,
      lastName: body.lastName,
      passwordHash: tempPassword,
      mustChangePassword: true
    });
    const { html: html2, text: text2 } = await getMailTemplates(RegistrationConfirmation, {
      email: body.email,
      password: "Welcome123!",
      mainMessage: `un compte vous a été créé pour vous`,
      endMessage: "⚠️ N'oubliez pas de changer votre mot de passe dès votre première connexion."
    });
    await sendEmail({
      to: body.email,
      subject: RegistrationConfirmationSubject,
      text: text2,
      html: html2
    });
    userId = insertId;
  }
  const [existingMember] = await db.select({
    organisationId: organisationMembers.organisationId,
    organisationName: organisations.name,
    role: organisationMembers.role
  }).from(organisationMembers).leftJoin(
    organisations,
    eq(organisations.id, organisationMembers.organisationId)
  ).where(and(
    eq(organisationMembers.organisationId, orgId),
    eq(organisationMembers.userId, userId)
  ));
  let orgName: string | null | undefined;
  if (existingMember) {
    await db.update(organisationMembers).set({ role: body.role }).where(and(
      eq(organisationMembers.organisationId, orgId),
      eq(organisationMembers.userId, userId)
    ));
    orgName = existingMember.organisationName;
  } else {
    await db.insert(organisationMembers).values({
      organisationId: orgId,
      userId,
      role: body.role
    });
    const [organisation] = await db.select().from(organisations).where(eq(organisations.id, orgId));
    orgName = organisation?.name;
  }
  const { html, text } = await getMailTemplates(RoleChanged, {
    organisation: orgName,
    role: body.role
  });
  await sendEmail({
    to: body.email,
    subject: RoleChangedSubject,
    text,
    html
  });
  if (body.projectId) {
    await db.insert(projectSubscriptions).values({
      userId,
      projectId: body.projectId
    }).onDuplicateKeyUpdate({ set: { userId } });
    const [project] = await db.select().from(projects).where(eq(projects.id, body.projectId));
    const { html: html2, text: text2 } = await getMailTemplates(ProjectSubscription, {
      project: project?.name
    });
    await sendEmail({
      to: body.email,
      subject: ProjectSubscriptionSubject,
      text: text2,
      html: html2
    });
  }
  return {
    success: true,
    userId,
    isNewUser: !existingUser,
    message: existingUser ? "Utilisateur ajouté à l'organisation" : "Compte créé et ajouté à l'organisation"
  };
});
