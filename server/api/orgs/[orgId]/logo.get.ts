import { eq, or } from 'drizzle-orm';
import { defineEventHandler, getRouterParam, createError, setHeader } from 'h3';
import { getDb } from '../../../db/index';
import { organisations } from '../../../db/schema';

// Logo d'une organisation (par id ou slug), stocké en base.
export default defineEventHandler(async (event) => {
  const param = getRouterParam(event, "orgId") ?? '';
  const db = await getDb();
  const [org] = await db.select({ logoMimeType: organisations.logoMimeType, logoBytes: organisations.logoBytes })
    .from(organisations)
    .where(or(eq(organisations.slug, param), eq(organisations.id, Number(param) || -1))).limit(1);
  if (!org?.logoBytes || !org.logoMimeType) throw createError({ statusCode: 404, message: "Logo non trouvé" });
  const bytes = Buffer.isBuffer(org.logoBytes) ? org.logoBytes : Buffer.from(org.logoBytes as any);
  setHeader(event, 'Content-Type', org.logoMimeType);
  setHeader(event, 'Content-Length', bytes.length);
  setHeader(event, 'Cache-Control', 'public, max-age=3600');
  return bytes;
});
