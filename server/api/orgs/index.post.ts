import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { defineEventHandler, readBody, createError } from 'h3';
import { requireUser } from '../../auth/middleware';
import { getDb } from '../../db/index';
import { organisations, organisationMembers } from '../../db/schema';

const Schema = z.object({
  name: z.string().min(2).max(255),
  slug: z.string().min(2).max(255).regex(/^[a-z0-9-]+$/)
});

export default defineEventHandler(async (event) => {
  const ctx = event.context.auth ?? { kind: "anonymous" as const };
  requireUser(ctx);
  const body = Schema.parse(await readBody(event));
  const db = await getDb();
  const [{ insertId }] = await db.insert(organisations).values({
    name: body.name,
    slug: body.slug,
    createdByUserId: ctx.userId
  });
  const [org] = await db.select().from(organisations).where(eq(organisations.id, insertId)).limit(1);
  if (!org) {
    throw createError({ statusCode: 500, message: "Organisation introuvable après création." });
  }
  await db.insert(organisationMembers).values({
    organisationId: org.id,
    userId: ctx.userId,
    role: "ADMIN"
  });
  return org;
});
