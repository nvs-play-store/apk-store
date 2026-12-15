import { eq } from 'drizzle-orm';
import { defineEventHandler, getRouterParam, createError } from 'h3';
import { requireSuperAdmin } from '../../../auth/middleware';
import { getDb } from '../../../db/index';
import { contactSubjects, contactMessages } from '../../../db/schema';

export default defineEventHandler(async (event) => {
  const ctx = event.context.auth ?? { kind: "anonymous" as const };
  requireSuperAdmin(ctx);
  const id = Number(getRouterParam(event, "id"));
  if (isNaN(id)) {
    throw createError({ statusCode: 400, statusMessage: "Invalid ID" });
  }
  const db = await getDb();
  const [message] = await db.select({
    id: contactMessages.id,
    name: contactMessages.name,
    email: contactMessages.email,
    subjectId: contactMessages.subjectId,
    otherSubject: contactMessages.otherSubject,
    message: contactMessages.message,
    createdAt: contactMessages.createdAt,
    subjectLabel: contactSubjects.label
  }).from(contactMessages).leftJoin(contactSubjects, eq(contactMessages.subjectId, contactSubjects.id)).where(eq(contactMessages.id, id));
  if (!message) {
    throw createError({ statusCode: 404, statusMessage: "Message not found" });
  }
  return message;
});
