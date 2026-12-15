import { defineEventHandler, readBody, createError } from 'h3';
import VerificationCode from '../../../app/mails/VerificationCode.vue';
import { getMailTemplates } from '../../../app/utils/emails';
import { getDb } from '../../db/index';
import { verificationCodes } from '../../db/schema';
import { sendEmail } from '../../services/email';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const { email } = body;
  if (!email || !email.includes("@")) {
    throw createError({
      statusCode: 400,
      statusMessage: "Email invalide"
    });
  }
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
  const db = await getDb();
  await db.insert(verificationCodes).values({
    email,
    type: "CONTACT_FORM",
    code,
    expiresAt
  });
  const { html, text } = await getMailTemplates(VerificationCode, {
    code
  });
  await sendEmail({
    to: email,
    subject: "Votre code de vérification - APK Store",
    text,
    html
  });
  return { success: true };
});
