import { z } from 'zod';
import { and, eq, gt, isNull } from 'drizzle-orm';
import { defineEventHandler, readBody, createError } from 'h3';
import PasswordChangedConfirmation, { subject as PasswordChangedConfirmationSubject } from '../../../app/mails/PasswordChangedConfirmation.vue';
import { getMailTemplates } from '../../../app/utils/emails';
import { getDb } from '../../db/index';
import { verificationCodes, users } from '../../db/schema';
import { hashPassword } from '../../security/password';
import { sendEmail } from '../../services/email';

const Schema = z.object({
  token: z.string(),
  password: z.string().min(12).max(256)
});

export default defineEventHandler(async (event) => {
  const body = Schema.parse(await readBody(event));
  const db = await getDb();
  const [verification] = await db.select().from(verificationCodes).where(and(
    eq(verificationCodes.code, body.token),
    eq(verificationCodes.type, "PASSWORD_RESET"),
    gt(verificationCodes.expiresAt, new Date()),
    isNull(verificationCodes.usedAt)
  ));
  if (!verification || verification.userId === null) {
    throw createError({ statusCode: 400, message: "Lien invalide ou expiré." });
  }
  const pwHash = await hashPassword(body.password);
  await db.update(users).set({
    passwordHash: pwHash,
    mustChangePassword: false,
    updatedAt: new Date()
  }).where(eq(users.id, verification.userId));
  await db.update(verificationCodes).set({ usedAt: new Date() }).where(eq(verificationCodes.id, verification.id));
  const [user] = await db.select().from(users).where(eq(users.id, verification.userId));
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
