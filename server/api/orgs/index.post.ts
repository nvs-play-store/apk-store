import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { defineEventHandler, readBody, createError, readMultipartFormData, getHeader } from 'h3';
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
  let body: z.infer<typeof Schema>;
  let logo: { type?: string, data: Buffer } | undefined;
  if ((getHeader(event, 'content-type') || '').includes('multipart/form-data')) {
    const form = await readMultipartFormData(event);
    const field = (name: string) => form?.find((f) => f.name === name)?.data.toString();
    body = Schema.parse({ name: field('name'), slug: field('slug') });
    const file = form?.find((f) => f.name === 'logo' && f.data?.length);
    if (file) {
      if (!file.type?.startsWith('image/')) throw createError({ statusCode: 400, message: "Le logo doit être une image" });
      logo = file;
    }
  } else {
    body = Schema.parse(await readBody(event));
  }
  const db = await getDb();
  const [{ insertId }] = await db.insert(organisations).values({
    name: body.name,
    slug: body.slug,
    createdByUserId: ctx.userId,
    logoMimeType: logo?.type ?? null,
    logoBytes: logo?.data ?? null
  });
  const [org] = await db.select({ id: organisations.id, name: organisations.name, slug: organisations.slug, createdByUserId: organisations.createdByUserId, createdAt: organisations.createdAt }).from(organisations).where(eq(organisations.id, insertId)).limit(1);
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
