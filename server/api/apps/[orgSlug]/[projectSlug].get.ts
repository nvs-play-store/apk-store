import { eq, and, desc } from 'drizzle-orm';
import { defineEventHandler, getRouterParam, createError } from 'h3';
import { resolveAuth } from '../../../auth/middleware';
import { getDb } from '../../../db/index';
import { projects, organisations, organisationMembers, apkArtifacts, projectVersions, projectImages, projectTags, projectToTags } from '../../../db/schema';

export default defineEventHandler(async (event) => {
  const orgSlug = getRouterParam(event, "orgSlug");
  const projectSlug = getRouterParam(event, "projectSlug");
  if (!orgSlug || !projectSlug) {
    throw createError({ statusCode: 400, statusMessage: "Missing parameters" });
  }
  const auth = await resolveAuth(event);
  const db = await getDb();
  const [project] = await db.select({
    id: projects.id,
    name: projects.name,
    slug: projects.slug,
    description: projects.description,
    platform: projects.platform,
    isPublic: projects.isPublic,
    logoImageId: projects.logoImageId,
    organisationId: organisations.id,
    organisationSlug: organisations.slug,
    organisationName: organisations.name,
    createdByUserId: projects.createdByUserId,
    organisationCreatedByUserId: organisations.createdByUserId,
    createdAt: projects.createdAt,
    updatedAt: projects.updatedAt
  }).from(projects).innerJoin(organisations, eq(projects.organisationId, organisations.id)).where(
    and(
      eq(organisations.slug, orgSlug),
      eq(projects.slug, projectSlug)
    )
  ).limit(1);
  if (!project) {
    throw createError({ statusCode: 404, statusMessage: "Project not found" });
  }
  if (!project.isPublic) {
    if (auth.kind !== "user") {
      throw createError({ statusCode: 403, statusMessage: "Forbidden" });
    }
    const [member] = await db.select().from(organisationMembers).where(
      and(
        eq(organisationMembers.organisationId, project.organisationId),
        eq(organisationMembers.userId, auth.userId)
      )
    );
    if (!member) {
      throw createError({ statusCode: 403, statusMessage: "Forbidden" });
    }
  }
  const versions = await db.select({
    id: projectVersions.id,
    versionName: projectVersions.versionName,
    changelog: projectVersions.changelog,
    isPrerelease: projectVersions.isPrerelease,
    createdAt: projectVersions.createdAt,
    artifactId: apkArtifacts.id,
    fileSize: apkArtifacts.fileSize,
    sha256: apkArtifacts.sha256,
    uploadedAt: apkArtifacts.createdAt
  }).from(projectVersions).leftJoin(apkArtifacts, eq(projectVersions.currentApkArtifactId, apkArtifacts.id)).where(eq(projectVersions.projectId, project.id)).orderBy(desc(projectVersions.createdAt));
  const screenshots = await db.select({
    id: projectImages.id
  }).from(projectImages).where(eq(projectImages.projectId, project.id));
  const tags = await db.select({
    id: projectTags.id,
    name: projectTags.name,
    slug: projectTags.slug
  }).from(projectTags).innerJoin(projectToTags, eq(projectTags.id, projectToTags.tagId)).where(eq(projectToTags.projectId, project.id));
  // Suppression réservée au créateur du projet ; pour les projets existants
  // sans créateur connu (createdByUserId null), repli sur le créateur de
  // l'organisation, comme dans DELETE /api/projects/[projectId].
  const isCreator = auth.kind === "user" && (
    project.createdByUserId === auth.userId
    || (project.createdByUserId == null && project.organisationCreatedByUserId === auth.userId)
  );
  return {
    ...project,
    isCreator,
    versions: versions.map((v) => ({
      ...v,
      sha256: v.sha256 ? Buffer.from(v.sha256).toString("hex") : null
    })),
    screenshotIds: screenshots.filter((s) => s.id !== project.logoImageId).map((s) => s.id),
    tags
  };
});
