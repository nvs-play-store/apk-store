import { eq } from 'drizzle-orm';
import { defineEventHandler, getRouterParam, getRequestIP, setHeader } from 'h3';
import { getDb } from '../../db/index';
import { projectVersions, projects, apkArtifacts, downloadEvents } from '../../db/schema';
import { openStoredApk } from '../../services/apkStorage';
import { subscribeToProject } from '../../services/subscriptions';

export default defineEventHandler(async (event) => {
  const artifactId = Number(getRouterParam(event, "artifactId"));
  if (!Number.isFinite(artifactId)) {
    event.node.res.statusCode = 400;
    return { error: "invalid_artifact" };
  }
  const db = await getDb();
  const [row] = await db.select({
    id: apkArtifacts.id,
    filePath: apkArtifacts.filePath,
    mimeType: apkArtifacts.mimeType,
    fileSize: apkArtifacts.fileSize,
    projectId: projects.id,
    organisationId: projects.organisationId,
    projectSlug: projects.slug,
    projectName: projects.name,
    versionName: projectVersions.versionName,
    isPrerelease: projectVersions.isPrerelease
  }).from(apkArtifacts).innerJoin(projectVersions, eq(apkArtifacts.projectVersionId, projectVersions.id)).innerJoin(projects, eq(projectVersions.projectId, projects.id)).where(eq(apkArtifacts.id, artifactId));
  if (!row) {
    event.node.res.statusCode = 404;
    return { error: "not_found" };
  }
  const ctx = event.context.auth;
  const userId = ctx?.kind === "user" ? ctx.userId : null;
  if (userId) {
    await subscribeToProject(userId, row.projectId);
  }
  const userAgent = event.node.req.headers["user-agent"];
  const ip = getRequestIP(event, { xForwardedFor: true });
  await db.insert(downloadEvents).values({
    userId,
    apkArtifactId: row.id,
    projectId: row.projectId,
    organisationId: row.organisationId,
    userAgent,
    ip: ip ? Buffer.from(ip) : null
  });
  const stream = await openStoredApk(row.filePath);
  setHeader(event, "content-type", row.mimeType);
  setHeader(event, "content-length", row.fileSize);
  const suffix = row.isPrerelease ? "prerelease" : "dev";
  const filename = `${row.projectSlug}-${row.versionName}-${suffix}.apk`;
  setHeader(event, "content-disposition", `attachment; filename="${filename}"`);
  return stream;
});
