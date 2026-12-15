import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { defineEventHandler, getRouterParam, createError, readBody } from 'h3';
import { requireSuperAdmin } from '../../../../auth/middleware';
import { getDb } from '../../../../db/index';
import { contactSubjects, contactMessages } from '../../../../db/schema';
import { sendEmail } from '../../../../services/email';

const replySchema = z.object({
  message: z.string().min(1, "Le message ne peut pas être vide")
});

export default defineEventHandler(async (event) => {
  const ctx = event.context.auth ?? { kind: "anonymous" as const };
  requireSuperAdmin(ctx);
  const id = Number(getRouterParam(event, "id"));
  if (isNaN(id)) {
    throw createError({ statusCode: 400, statusMessage: "Invalid ID" });
  }
  const body = await readBody(event);
  const { message: replyText } = replySchema.parse(body);
  const db = await getDb();
  const [originalMessage] = await db.select({
    id: contactMessages.id,
    email: contactMessages.email,
    otherSubject: contactMessages.otherSubject,
    subjectLabel: contactSubjects.label
  }).from(contactMessages).leftJoin(contactSubjects, eq(contactMessages.subjectId, contactSubjects.id)).where(eq(contactMessages.id, id));
  if (!originalMessage) {
    throw createError({ statusCode: 404, statusMessage: "Message not found" });
  }
  const subject = originalMessage.subjectLabel || originalMessage.otherSubject || "Contact APK Store";
  await sendEmail({
    to: originalMessage.email,
    subject: `Re: ${subject}`,
    text: replyText
    // On pourrait ajouter du HTML plus tard si besoin
  });
  return { success: true };
});
