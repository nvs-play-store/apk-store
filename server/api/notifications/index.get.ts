import { and, eq, isNull, desc } from 'drizzle-orm';
import { defineEventHandler, getQuery } from 'h3';
import { requireUser } from '../../auth/middleware';
import { getDb } from '../../db/index';
import { notifications } from '../../db/schema';

export default defineEventHandler(async (event) => {
  const ctx = event.context.auth ?? { kind: "anonymous" as const };
  requireUser(ctx);
  const q = getQuery(event);
  const unreadOnly = q.unread === "1" || q.unread === "true";
  const db = await getDb();
  const where = unreadOnly ? and(eq(notifications.userId, ctx.userId), isNull(notifications.readAt)) : eq(notifications.userId, ctx.userId);
  const rows = await db.select().from(notifications).where(where).orderBy(desc(notifications.createdAt)).limit(100);
  return { items: rows };
});
