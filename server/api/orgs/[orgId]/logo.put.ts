import { eq } from 'drizzle-orm';
import { defineEventHandler, getRouterParam, createError, readMultipartFormData } from 'h3';
import { requireUser } from '../../../auth/middleware';
import { requireOrgRole } from '../../../auth/rbac';
import { getDb } from '../../../db/index';
import { organisations } from '../../../db/schema';

// Modifier le logo d'une organisation : ADMIN uniquement, image en base.
export default defineEventHandler(async (event) => {
  const ctx = event.context.auth ?? { kind: "anonymous" as const };
  requireUser(ctx);
  const orgId = Number(getRouterParam(event, "orgId"));
  if (!Number.isFinite(orgId)) throw createError({ statusCode: 400, message: "Paramètres invalides" });
  const db = await getDb();
  const [org] = await db.select({ id: organisations.id }).from(organisations).where(eq(organisations.id, orgId)).limit(1);
  if (!org) throw createError({ statusCode: 404, message: "Organisation non trouvée" });
  await requireOrgRole(ctx, orgId, ["ADMIN"]);
  const form = await readMultipartFormData(event);
  const file = form?.find((f) => f.name === 'logo' && f.data?.length);
  if (!file) throw createError({ statusCode: 400, message: "Aucune image reçue" });
  if (!file.type?.startsWith('image/')) throw createError({ statusCode: 400, message: "Le logo doit être une image" });
  await db.update(organisations).set({ logoMimeType: file.type, logoBytes: file.data }).where(eq(organisations.id, orgId));
  return { success: true };
});
