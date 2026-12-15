import { eq } from 'drizzle-orm';
import { z } from 'zod';
import crypto from 'node:crypto';
import { defineEventHandler, readMultipartFormData, createError, getRouterParam } from 'h3';
import { requireUser } from '../../../auth/middleware';
import { requireOrgRole } from '../../../auth/rbac';
import { getDb } from '../../../db/index';
import { projects, projectImages, projectToTags, projectTags } from '../../../db/schema';
import { cleanupImages } from '../../../services/imageStorage';
import { slugify } from '../../../utils/slugify';

const Schema = z.object({
  name: z.string().min(2).max(255),
  description: z.string().max(1000).optional().nullable(),
  platform: z.enum(["MOBILE", "VR"]).default("MOBILE"),
  isPublic: z.preprocess((val) => val === "true" || val === true, z.boolean()).default(true),
  tags: z.preprocess((val) => {
    if (typeof val === "string") return val.split(",").map((s) => s.trim()).filter((s) => s !== "");
    return val;
  }, z.array(z.string())).optional().default([])
});

export default defineEventHandler(async (event) => {
  const ctx = event.context.auth ?? { kind: "anonymous" as const };
  requireUser(ctx);
  const form = await readMultipartFormData(event);
  if (!form) throw createError({ statusCode: 400, message: "Body multipart manquant" });
  const projectId = Number(getRouterParam(event, "projectId"));
  if (!Number.isFinite(projectId)) {
    throw createError({ statusCode: 400, message: "Paramètres invalides" });
  }
  const db = await getDb();
  const [project] = await db.select().from(projects).where(eq(projects.id, projectId));
  if (!project) {
    throw createError({ statusCode: 404, message: "Projet non trouvé" });
  }
  await requireOrgRole(ctx, project.organisationId, ["ADMIN", "DEVELOPER"]);
  const fields: Record<string, string> = {};
  const files: { name: string; type: string; data: Buffer; filename?: string }[] = [];
  for (const part of form) {
    if (part.type?.startsWith("image/")) {
      files.push({
        name: part.name ?? "file",
        type: part.type ?? "application/octet-stream",
        data: part.data,
        filename: part.filename
      });
    } else {
      if (part.name) fields[part.name] = part.data.toString();
    }
  }
  const logo = files.find((f) => f.name === "logo");
  const screenshots = files.filter((f) => f.name === "screenshots");
  try {
    const body = Schema.parse(fields);
    await db.transaction(async (tx) => {
      await tx.update(projects).set({
        name: body.name,
        description: body.description,
        platform: body.platform,
        isPublic: body.isPublic,
        updatedAt: new Date()
      }).where(eq(projects.id, projectId));
      if (logo) {
        const [{ insertId: logoId }] = await tx.insert(projectImages).values({
          projectId,
          mimeType: logo.type,
          bytes: logo.data,
          sha256: crypto.createHash("sha256").update(logo.data).digest()
        });
        await tx.update(projects).set({
          logoImageId: logoId,
          updatedAt: new Date()
        }).where(eq(projects.id, projectId));
      }
      await tx.delete(projectToTags).where(eq(projectToTags.projectId, projectId));
      if (body.tags.length > 0) {
        for (const tagName of body.tags) {
          const tagSlug = slugify(tagName);
          let tag = await tx.select().from(projectTags).where(eq(projectTags.slug, tagSlug)).limit(1).then((r) => r[0]);
          if (!tag) {
            const [{ insertId: tagId }] = await tx.insert(projectTags).values({
              name: tagName,
              slug: tagSlug
            });
            tag = { id: tagId, name: tagName, slug: tagSlug, createdAt: new Date() };
          }
          await tx.insert(projectToTags).values({
            projectId,
            tagId: tag.id
          }).onDuplicateKeyUpdate({ set: { projectId } });
        }
      }
      for (const img of screenshots) {
        await tx.insert(projectImages).values({
          projectId,
          mimeType: img.type,
          bytes: img.data,
          sha256: crypto.createHash("sha256").update(img.data).digest()
        });
      }
    });
    return { success: true };
  } finally {
    const allImages = [...screenshots];
    if (logo) allImages.push(logo);
    // Les fichiers multipart en mémoire n'ont pas de tmpPath : cleanupImages les ignore.
    await cleanupImages(allImages as unknown as Parameters<typeof cleanupImages>[0]);
  }
});
