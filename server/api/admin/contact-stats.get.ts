import { count, eq, isNotNull } from 'drizzle-orm';
import { defineEventHandler } from 'h3';
import { requireSuperAdmin } from '../../auth/middleware';
import { getDb } from '../../db/index';
import { contactSubjects, contactMessages } from '../../db/schema';

export default defineEventHandler(async (event) => {
  const ctx = event.context.auth ?? { kind: "anonymous" as const };
  requireSuperAdmin(ctx);
  const db = await getDb();
  const stats = await db.select({
    subjectId: contactSubjects.id,
    subjectLabel: contactSubjects.label,
    count: count(contactMessages.id)
  }).from(contactSubjects).leftJoin(contactMessages, eq(contactSubjects.id, contactMessages.subjectId)).groupBy(contactSubjects.id, contactSubjects.label);
  const [otherDetails] = await db.select({
    count: count(contactMessages.id)
  }).from(contactMessages).where(isNotNull(contactMessages.otherSubject));
  return [
    ...stats.map((s) => ({
      ...s,
      isOther: false
    })),
    {
      subjectId: null,
      subjectLabel: 'Précisions "Autre"',
      count: otherDetails?.count || 0,
      isOther: true
    }
  ];
});
