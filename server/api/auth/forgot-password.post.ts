import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { randomBytes } from 'node:crypto';
import { defineEventHandler, readBody } from 'h3';
import ForgotPassword, { subject as ForgotPasswordSubject } from '../../../app/mails/ForgotPassword.vue';
import { getMailTemplates } from '../../../app/utils/emails';
import { getDb } from '../../db/index';
import { users, verificationCodes } from '../../db/schema';
import { sendEmail } from '../../services/email';
import { getEnv } from '../../utils/env';

const Schema = z.object({
  email: z.string().email()
});

export default defineEventHandler(async (event) => {
  const body = Schema.parse(await readBody(event));
  const db = await getDb();
  const [user] = await db.select().from(users).where(eq(users.email, body.email));
  if (!user) {
    return { success: true };
  }
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + 3600 * 1000);
  await db.insert(verificationCodes).values({
    userId: user.id,
    type: "PASSWORD_RESET",
    code: token,
    expiresAt
  });
  const env = getEnv();
  const resetUrl = `${env.APP_ORIGIN}/reset-password?token=${token}`;
  const { html, text } = await getMailTemplates(ForgotPassword, {
    url: resetUrl
  });
  await sendEmail({
    to: user.email,
    subject: ForgotPasswordSubject,
    text,
    html
  });
  return { success: true };
});
