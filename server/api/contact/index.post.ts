import { and, eq, gt, isNull } from 'drizzle-orm';
import { defineEventHandler, readBody, createError } from 'h3';
import ContactMessage from '../../../app/mails/ContactMessage.vue';
import { getMailTemplates } from '../../../app/utils/emails';
import { getDb } from '../../db/index';
import { verificationCodes, contactSubjects, contactMessages } from '../../db/schema';
import { sendEmail } from '../../services/email';
import { getEnv } from '../../utils/env';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const { name, email, subjectId, otherSubject, message, code } = body;
  if (!name || !email || !subjectId && !otherSubject || !message || !code) {
    throw createError({
      statusCode: 400,
      statusMessage: "Tous les champs sont obligatoires"
    });
  }
  const db = await getDb();
  const verification = await db.select().from(verificationCodes).where(and(
    eq(verificationCodes.email, email),
    eq(verificationCodes.code, code),
    eq(verificationCodes.type, "CONTACT_FORM"),
    gt(verificationCodes.expiresAt, new Date()),
    isNull(verificationCodes.usedAt)
  )).then((r) => r[0]);
  if (!verification) {
    throw createError({
      statusCode: 400,
      statusMessage: "Code de vérification invalide ou expiré"
    });
  }
  let finalSubject = otherSubject;
  if (subjectId) {
    const sub = await db.select().from(contactSubjects).where(eq(contactSubjects.id, subjectId)).then((r) => r[0]);
    if (sub) {
      finalSubject = sub.label;
      if (otherSubject) {
        finalSubject += ` (${otherSubject})`;
      }
    }
  }
  await db.insert(contactMessages).values({
    name,
    email,
    subjectId: subjectId ? Number(subjectId) : null,
    otherSubject: otherSubject || null,
    message
  });
  await db.update(verificationCodes).set({ usedAt: new Date() }).where(eq(verificationCodes.id, verification.id));
  const env = getEnv();
  const adminEmail = env.SMTP_FROM_EMAIL;
  const { html, text } = await getMailTemplates(ContactMessage, {
    name,
    email,
    subject: finalSubject,
    message
  });
  if (adminEmail) await sendEmail({
    to: adminEmail,
    subject: `[Contact APK Store] ${finalSubject}`,
    text,
    html
  });
  return { success: true };
});
