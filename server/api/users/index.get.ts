import { and, ne, or, like } from 'drizzle-orm';
import { defineEventHandler, getQuery } from 'h3';
import { requireUser } from '../../auth/middleware';
import { getDb } from '../../db/index';
import { users } from '../../db/schema';

export default defineEventHandler(async (event) => {
  const ctx = event.context.auth ?? { kind: "anonymous" as const };
  requireUser(ctx);
  const rawQuery = getQuery(event).q;
  const query = typeof rawQuery === "string" ? rawQuery.trim() : undefined;
  const db = await getDb();
  const where = query ? and(
    ne(users.id, ctx.userId),
    or(
      like(users.firstName, `%${query}%`),
      like(users.lastName, `%${query}%`),
      like(users.email, `%${query}%`)
    )
  ) : ne(users.id, ctx.userId);
  return await db.select({
    id: users.id,
    email: users.email,
    firstName: users.firstName,
    lastName: users.lastName
  }).from(users).where(where).limit(50);
});
