import { z } from 'zod';
import { and, eq, gt, isNull, desc } from 'drizzle-orm';
import { defineEventHandler, createError, readBody } from 'h3';
import PasswordChangedConfirmation, { subject as PasswordChangedConfirmationSubject } from '../../../app/mails/PasswordChangedConfirmation.vue';
import { getMailTemplates } from '../../../app/utils/emails';
import { getDb } from '../../db/index';
import { verificationCodes, users } from '../../db/schema';
import { hashPassword } from '../../security/password';
import { sendEmail } from '../../services/email';

const Schema = z.object({
  code: z.string(),
  newPassword: z.string().min(12).max(256)
});

export default defineEventHandler(async (event) => {
  const ctx = event.context.auth;
  if (!ctx || ctx.kind !== "user") {
    throw createError({ statusCode: 401, message: "Non authentifié" });
  }
  const body = Schema.parse(await readBody(event));
  const db = await getDb();
  const [verification] = await db.select().from(verificationCodes).where(and(
    eq(verificationCodes.userId, ctx.userId),
    eq(verificationCodes.code, body.code),
    eq(verificationCodes.type, "PASSWORD_CHANGE"),
    gt(verificationCodes.expiresAt, new Date()),
    isNull(verificationCodes.usedAt)
  )).orderBy(desc(verificationCodes.createdAt)).limit(1);
  if (!verification) {
    throw createError({ statusCode: 400, message: "Code invalide ou expiré." });
  }
  const pwHash = await hashPassword(body.newPassword);
  await db.update(users).set({
    passwordHash: pwHash,
    mustChangePassword: false,
    updatedAt: new Date()
  }).where(eq(users.id, ctx.userId));
  await db.update(verificationCodes).set({ usedAt: new Date() }).where(eq(verificationCodes.id, verification.id));
  const [user] = await db.select().from(users).where(eq(users.id, ctx.userId));
  if (user) {
    const { html, text } = await getMailTemplates(PasswordChangedConfirmation, {
      firstName: user.firstName
    });
    await sendEmail({
      to: user.email,
      subject: PasswordChangedConfirmationSubject,
      text,
      html
    });
  }
  return { success: true };
});
