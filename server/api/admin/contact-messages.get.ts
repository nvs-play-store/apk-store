import { eq, desc } from 'drizzle-orm';
import { defineEventHandler } from 'h3';
import { requireSuperAdmin } from '../../auth/middleware';
import { getDb } from '../../db/index';
import { contactSubjects, contactMessages } from '../../db/schema';

export default defineEventHandler(async (event) => {
  const ctx = event.context.auth ?? { kind: "anonymous" as const };
  requireSuperAdmin(ctx);
  const db = await getDb();
  return await db.select({
    id: contactMessages.id,
    name: contactMessages.name,
    email: contactMessages.email,
    subjectId: contactMessages.subjectId,
    otherSubject: contactMessages.otherSubject,
    message: contactMessages.message,
    createdAt: contactMessages.createdAt,
    subjectLabel: contactSubjects.label
  }).from(contactMessages).leftJoin(contactSubjects, eq(contactMessages.subjectId, contactSubjects.id)).orderBy(desc(contactMessages.createdAt));
});
