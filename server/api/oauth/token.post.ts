import { z } from 'zod';
import { eq } from 'drizzle-orm';
import crypto from 'node:crypto';
import { defineEventHandler, readBody } from 'h3';
import { getDb } from '../../db/index';
import { oauthClients, oauthAuthCodes, oauthRefreshTokens, users } from '../../db/schema';
import { verifyPkce } from '../../oauth/pkce';
import { normalizeScope } from '../../oauth/scopes';
import { sha256, newRefreshToken } from '../../oauth/tokens';
import { signAccessToken } from '../../security/jwt';
import { verifyPassword } from '../../security/password';
import { enforceRateLimit } from '../../security/rateLimit';
import { getEnv } from '../../utils/env';

const TokenSchema = z.object({
  grant_type: z.enum(["authorization_code", "refresh_token", "client_credentials", "password"]),
  client_id: z.string().min(1),
  client_secret: z.string().optional(),
  code: z.string().optional(),
  redirect_uri: z.string().optional(),
  code_verifier: z.string().optional(),
  refresh_token: z.string().optional(),
  scope: z.string().optional(),
  username: z.string().optional(),
  // password grant
  password: z.string().optional()
  // password grant
});

export default defineEventHandler(async (event) => {
  enforceRateLimit(event, "oauth-token");
  const env = getEnv();
  const body = TokenSchema.parse(await readBody(event));
  const db = await getDb();
  const [client] = await db.select().from(oauthClients).where(eq(oauthClients.id, body.client_id));
  if (!client) {
    event.node.res.statusCode = 400;
    return { error: "invalid_client" };
  }
  if (client.isConfidential && !body.client_secret) {
    event.node.res.statusCode = 400;
    return { error: "invalid_client" };
  }
  const issueTokens = async (userId: number, scope: string) => {
    const sid = crypto.randomUUID();
    const accessToken = await signAccessToken({ sub: String(userId), sid, scope });
    const rt = newRefreshToken();
    const rtHash = sha256(rt);
    const exp = new Date(Date.now() + env.JWT_REFRESH_TTL_SECONDS * 1000);
    await db.insert(oauthRefreshTokens).values({
      tokenHash: rtHash,
      userId,
      clientId: client.id,
      scope,
      expiresAt: exp
    });
    return {
      token_type: "Bearer",
      access_token: accessToken,
      expires_in: env.JWT_ACCESS_TTL_SECONDS,
      refresh_token: rt,
      scope
    };
  };
  if (body.grant_type === "authorization_code") {
    if (!body.code || !body.redirect_uri || !body.code_verifier) {
      event.node.res.statusCode = 400;
      return { error: "invalid_request" };
    }
    const [codeRow] = await db.select().from(oauthAuthCodes).where(eq(oauthAuthCodes.id, body.code));
    if (!codeRow) {
      event.node.res.statusCode = 400;
      return { error: "invalid_grant" };
    }
    if (codeRow.clientId !== client.id || codeRow.redirectUri !== body.redirect_uri) {
      event.node.res.statusCode = 400;
      return { error: "invalid_grant" };
    }
    if (codeRow.expiresAt.getTime() < Date.now()) {
      event.node.res.statusCode = 400;
      return { error: "invalid_grant" };
    }
    if (!verifyPkce(body.code_verifier, codeRow.codeChallenge, codeRow.codeChallengeMethod)) {
      event.node.res.statusCode = 400;
      return { error: "invalid_grant" };
    }
    await db.delete(oauthAuthCodes).where(eq(oauthAuthCodes.id, codeRow.id));
    return await issueTokens(codeRow.userId, normalizeScope(codeRow.scope));
  }
  if (body.grant_type === "refresh_token") {
    if (!body.refresh_token) {
      event.node.res.statusCode = 400;
      return { error: "invalid_request" };
    }
    const hash = sha256(body.refresh_token);
    const [row] = await db.select().from(oauthRefreshTokens).where(eq(oauthRefreshTokens.tokenHash, hash));
    if (!row || row.clientId !== client.id) {
      event.node.res.statusCode = 400;
      return { error: "invalid_grant" };
    }
    if (row.revokedAt) {
      event.node.res.statusCode = 400;
      return { error: "invalid_grant" };
    }
    if (row.expiresAt.getTime() < Date.now()) {
      event.node.res.statusCode = 400;
      return { error: "invalid_grant" };
    }
    await db.update(oauthRefreshTokens).set({ revokedAt: new Date() }).where(eq(oauthRefreshTokens.id, row.id));
    const requestedScope = normalizeScope(body.scope ?? row.scope);
    return await issueTokens(row.userId, requestedScope);
  }
  if (body.grant_type === "client_credentials") {
    const scope = normalizeScope(body.scope ?? "");
    const sid = crypto.randomUUID();
    const accessToken = await signAccessToken({ sub: "0", sid, scope });
    return {
      token_type: "Bearer",
      access_token: accessToken,
      expires_in: env.JWT_ACCESS_TTL_SECONDS,
      scope
    };
  }
  if (body.grant_type === "password") {
    if (!body.username || !body.password) {
      event.node.res.statusCode = 400;
      return { error: "invalid_request" };
    }
    const [u] = await db.select().from(users).where(eq(users.email, body.username));
    if (!u) {
      event.node.res.statusCode = 400;
      return { error: "invalid_grant" };
    }
    const ok = await verifyPassword(u.passwordHash, body.password);
    if (!ok) {
      event.node.res.statusCode = 400;
      return { error: "invalid_grant" };
    }
    const scope = normalizeScope(body.scope ?? "public:read org:read notifications:read");
    return await issueTokens(u.id, scope);
  }
  event.node.res.statusCode = 400;
  return { error: "unsupported_grant_type" };
});
