import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { defineEventHandler, readBody, createError } from 'h3';
import { getDb } from '../../db/index';
import { projects } from '../../db/schema';
import { createEventAndNotify } from '../../services/notifications';

const Schema = z.object({
  projectId: z.number(),
  type: z.enum(["VERSION_CREATED", "APK_CREATED", "APK_REPLACED"]),
  title: z.string(),
  body: z.string(),
  payload: z.record(z.unknown()).optional().default({}),
  projectVersionId: z.number().optional(),
  apkArtifactId: z.number().optional()
});

export default defineEventHandler(async (event) => {
  const body = Schema.parse(await readBody(event));
  const db = await getDb();
  const [project] = await db.select().from(projects).where(eq(projects.id, body.projectId)).limit(1);
  if (!project) {
    throw createError({ statusCode: 404, message: "Projet non trouvé" });
  }
  await createEventAndNotify({
    type: body.type,
    organisationId: project.organisationId,
    projectId: project.id,
    projectSlug: project.slug,
    projectVersionId: body.projectVersionId,
    apkArtifactId: body.apkArtifactId,
    title: body.title,
    body: body.body,
    payload: body.payload
  });
  return { success: true };
});
