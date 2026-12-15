import crypto from 'node:crypto'
import { nanoid } from 'nanoid'

export function newRefreshToken(): string {
  return nanoid(80)
}

export function sha256(data: string | Buffer): Buffer {
  return crypto.createHash('sha256').update(data).digest()
}
