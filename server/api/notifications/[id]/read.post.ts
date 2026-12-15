import { and, eq } from 'drizzle-orm';
import { defineEventHandler, getRouterParam } from 'h3';
import { requireUser } from '../../../auth/middleware';
import { getDb } from '../../../db/index';
import { notifications } from '../../../db/schema';

export default defineEventHandler(async (event) => {
  const ctx = event.context.auth ?? { kind: "anonymous" as const };
  requireUser(ctx);
  const id = Number(getRouterParam(event, "id"));
  if (!Number.isFinite(id)) {
    event.node.res.statusCode = 400;
    return { error: "invalid_notification" };
  }
  const db = await getDb();
  await db.update(notifications).set({ readAt: new Date() }).where(and(eq(notifications.id, id), eq(notifications.userId, ctx.userId)));
  return { read: true };
});
