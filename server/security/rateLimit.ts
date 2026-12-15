import { getRequestIP, type H3Event } from 'h3'
import { getEnv } from '../utils/env'
import { httpError } from '../api/utils/response'

interface Bucket {
  count: number
  resetAtMs: number
}

const buckets = new Map<string, Bucket>()

export function enforceRateLimit(event: H3Event, keySuffix: string): void {
  const env = getEnv()
  const ip = getRequestIP(event) ?? 'unknown'
  const key = `${ip}:${keySuffix}`
  const now = Date.now()
  const bucket = buckets.get(key)
  if (!bucket || now >= bucket.resetAtMs) {
    buckets.set(key, { count: 1, resetAtMs: now + env.RATE_LIMIT_WINDOW_SECONDS * 1000 })
    return
  }
  bucket.count += 1
  if (bucket.count > env.RATE_LIMIT_MAX) {
    throw httpError(429, 'Too many requests')
  }
}
