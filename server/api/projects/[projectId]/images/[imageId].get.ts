import { and, eq } from 'drizzle-orm';
import { defineEventHandler, getRouterParam, createError, setHeader } from 'h3';
import { getDb } from '../../../../db/index';
import { projectImages } from '../../../../db/schema';

export default defineEventHandler(async (event) => {
  const projectId = Number(getRouterParam(event, "projectId"));
  const imageId = Number(getRouterParam(event, "imageId"));
  if (!Number.isFinite(projectId) || !Number.isFinite(imageId)) {
    throw createError({ statusCode: 400, message: "Paramètres invalides" });
  }
  const db = await getDb();
  const [image] = await db.select({
    mimeType: projectImages.mimeType,
    bytes: projectImages.bytes
  }).from(projectImages).where(and(
    eq(projectImages.id, imageId),
    eq(projectImages.projectId, projectId)
  )).limit(1);
  if (!image) {
    throw createError({ statusCode: 404, message: "Image non trouvée" });
  }
  const bytes = Buffer.isBuffer(image.bytes)
    ? image.bytes
    : Buffer.from(image.bytes as unknown as string, 'binary');
  setHeader(event, "Content-Type", image.mimeType);
  setHeader(event, "Content-Length", bytes.length);
  setHeader(event, "Cache-Control", "public, max-age=86400");
  return bytes;
});
