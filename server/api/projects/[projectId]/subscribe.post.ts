import { defineEventHandler, getRouterParam } from 'h3';
import { requireUser } from '../../../auth/middleware';
import { subscribeToProject } from '../../../services/subscriptions';

export default defineEventHandler(async (event) => {
  const ctx = event.context.auth ?? { kind: "anonymous" as const };
  requireUser(ctx);
  const projectId = Number(getRouterParam(event, "projectId"));
  if (!Number.isFinite(projectId)) {
    event.node.res.statusCode = 400;
    return { error: "invalid_project" };
  }
  await subscribeToProject(ctx.userId, projectId);
  return { subscribed: true };
});
