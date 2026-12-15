import { eq } from 'drizzle-orm';
import { randomInt } from 'node:crypto';
import { defineEventHandler, createError } from 'h3';
import ChangePasswordCode, { subject as ChangePasswordCodeSubject } from '../../../app/mails/ChangePasswordCode.vue';
import { getMailTemplates } from '../../../app/utils/emails';
import { getDb } from '../../db/index';
import { users, verificationCodes } from '../../db/schema';
import { sendEmail } from '../../services/email';

export default defineEventHandler(async (event) => {
  const ctx = event.context.auth;
  if (!ctx || ctx.kind !== "user") {
    throw createError({ statusCode: 401, message: "Non authentifié" });
  }
  const db = await getDb();
  const [user] = await db.select().from(users).where(eq(users.id, ctx.userId));
  if (!user) {
    throw createError({ statusCode: 404, message: "Utilisateur non trouvé" });
  }
  const code = randomInt(100000, 999999).toString();
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
  await db.insert(verificationCodes).values({
    userId: user.id,
    type: "PASSWORD_CHANGE",
    code,
    expiresAt
  });
  const { html, text } = await getMailTemplates(ChangePasswordCode, {
    code
  });
  await sendEmail({
    to: user.email,
    subject: ChangePasswordCodeSubject,
    text,
    html
  });
  return { success: true };
});
