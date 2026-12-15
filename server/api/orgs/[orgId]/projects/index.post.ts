import { z } from 'zod';
import { and, eq, or } from 'drizzle-orm';
import fs from 'node:fs';
import { defineEventHandler, getRouterParam, createError } from 'h3';
import { requireUser } from '../../../../auth/middleware';
import { getDb } from '../../../../db/index';
import { organisationMembers, projects, projectImages, projectTags, projectToTags } from '../../../../db/schema';
import { parseProjectImages, cleanupImages } from '../../../../services/imageStorage';
import { slugify } from '../../../../utils/slugify';

const Schema = z.object({
  name: z.string().min(2).max(255),
  slug: z.string().min(2).max(255).regex(/^[a-z0-9-]+$/),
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
  const orgId = Number(getRouterParam(event, "orgId"));
  if (!Number.isFinite(orgId)) {
    throw createError({ statusCode: 400, message: "ID d'organisation invalide" });
  }
  const db = await getDb();
  const member = await db.select().from(organisationMembers).where(
    and(
      eq(organisationMembers.organisationId, orgId),
      eq(organisationMembers.userId, ctx.userId),
      or(
        eq(organisationMembers.role, "ADMIN"),
        eq(organisationMembers.role, "DEVELOPER")
      )
    )
  ).execute().then((r) => r[0]);
  if (!member) {
    throw createError({
      statusCode: 403,
      message: "Vous n'avez pas les droits nécessaires pour créer un projet dans cette organisation."
    });
  }
  const { logo, screenshots, fields } = await parseProjectImages(event);
  try {
    const body = Schema.parse(fields);
    return await db.transaction(async (tx) => {
      const [{ insertId: projectId }] = await tx.insert(projects).values({
        organisationId: orgId,
        name: body.name,
        slug: body.slug,
        description: body.description,
        platform: body.platform,
        isPublic: body.isPublic,
        // Créateur du projet : seul lui pourra le supprimer (voir
        // server/api/projects/[projectId].delete.ts).
        createdByUserId: ctx.userId
      });
      if (logo) {
        const [{ insertId: logoId }] = await tx.insert(projectImages).values({
          projectId,
          mimeType: logo.mimeType,
          bytes: fs.readFileSync(logo.tmpPath),
          sha256: logo.sha256
        });
        await tx.update(projects).set({ logoImageId: logoId }).where(eq(projects.id, projectId));
      }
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
          mimeType: img.mimeType,
          bytes: fs.readFileSync(img.tmpPath),
          sha256: img.sha256
        });
      }
      const [p] = await tx.select().from(projects).where(eq(projects.id, projectId)).limit(1);
      return p;
    });
  } finally {
    const allImages = [...screenshots];
    if (logo) allImages.push(logo);
    await cleanupImages(allImages);
  }
});
