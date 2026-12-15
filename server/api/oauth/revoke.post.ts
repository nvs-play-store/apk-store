import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { defineEventHandler, readBody } from 'h3';
import { getDb } from '../../db/index';
import { oauthRefreshTokens } from '../../db/schema';
import { sha256 } from '../../oauth/tokens';
import { enforceRateLimit } from '../../security/rateLimit';

const Schema = z.object({
  token: z.string().min(10),
  token_type_hint: z.enum(["refresh_token"]).optional()
});

export default defineEventHandler(async (event) => {
  enforceRateLimit(event, "oauth-revoke");
  const body = Schema.parse(await readBody(event));
  const db = await getDb();
  const hash = sha256(body.token);
  await db.update(oauthRefreshTokens).set({ revokedAt: new Date() }).where(eq(oauthRefreshTokens.tokenHash, hash));
  return { revoked: true };
});
