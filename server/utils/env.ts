import { z } from 'zod'

const envSchema = z.object({
  APP_ORIGIN: z.string().url(),
  DATABASE_URL: z.string().min(1),
  APK_STORAGE_ROOT: z.string().min(1),
  APK_MAX_BYTES: z.string().transform((v) => Number(v)).pipe(z.number().int().positive()),
  JWT_ISSUER: z.string().min(1),
  JWT_AUDIENCE: z.string().min(1),
  JWT_ACCESS_TTL_SECONDS: z.string().transform((v) => Number(v)).pipe(z.number().int().positive()),
  JWT_REFRESH_TTL_SECONDS: z.string().transform((v) => Number(v)).pipe(z.number().int().positive()),
  JWT_PRIVATE_KEY_PEM: z.string().min(1),
  JWT_PUBLIC_KEY_PEM: z.string().min(1),
  OAUTH_AUTH_CODE_TTL_SECONDS: z.string().transform((v) => Number(v)).pipe(z.number().int().positive()),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.string().optional(),
  SMTP_SECURE: z.string().optional(),
  SMTP_USER: z.string().optional(),
  SMTP_PASSWORD: z.string().optional(),
  SMTP_FROM_NAME: z.string().optional(),
  SMTP_FROM_EMAIL: z.string().optional(),
  RATE_LIMIT_WINDOW_SECONDS: z.string().optional(),
  RATE_LIMIT_MAX: z.string().optional(),
}).transform((o) => ({
  ...o,
  SMTP_SECURE: o.SMTP_SECURE ?? 'false',
  SMTP_PORT: o.SMTP_PORT ? Number(o.SMTP_PORT) : undefined,
  RATE_LIMIT_WINDOW_SECONDS: o.RATE_LIMIT_WINDOW_SECONDS ? Number(o.RATE_LIMIT_WINDOW_SECONDS) : 60,
  RATE_LIMIT_MAX: o.RATE_LIMIT_MAX ? Number(o.RATE_LIMIT_MAX) : 30,
}))

export type Env = z.infer<typeof envSchema>

export function getEnv(): Env {
  const parsed = envSchema.safeParse(process.env)
  if (!parsed.success) {
    const msg = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')
    throw new Error(`Invalid env: ${msg}`)
  }
  return parsed.data
}
