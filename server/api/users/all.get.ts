import { defineEventHandler } from 'h3';
import { requireSuperAdmin } from '../../auth/middleware';
import { getDb } from '../../db/index';
import { users } from '../../db/schema';

export default defineEventHandler(async (event) => {
  const ctx = event.context.auth ?? { kind: "anonymous" as const };
  requireSuperAdmin(ctx);
  const db = await getDb();
  return await db.select({
    id: users.id,
    email: users.email,
    firstName: users.firstName,
    lastName: users.lastName,
    isSuperAdmin: users.isSuperAdmin,
    createdAt: users.createdAt
  }).from(users).orderBy(users.lastName);
});
