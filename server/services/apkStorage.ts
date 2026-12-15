import crypto from 'node:crypto'
import fs from 'node:fs'
import fsp from 'node:fs/promises'
import path from 'node:path'
import Busboy from 'busboy'
import type { H3Event } from 'h3'
import { getEnv } from '../utils/env'
import { httpError } from '../api/utils/response'

export interface UploadedApk {
  tmpPath: string
  sha256: Buffer
  size: number
  mimeType: string
  originalName: string
}

function ensureDir(p: string): Promise<string | undefined> {
  return fsp.mkdir(p, { recursive: true })
}

function safeJoin(root: string, rel: string): string {
  const full = path.resolve(root, rel)
  if (!full.startsWith(path.resolve(root) + path.sep)) {
    throw new Error('Path traversal detected')
  }
  return full
}

export async function streamApkFromMultipart(event: H3Event): Promise<UploadedApk> {
  const env = getEnv()
  const req = event.node.req
  const contentType = req.headers['content-type']
  if (!contentType?.startsWith('multipart/form-data')) {
    throw httpError(415, 'Expected multipart/form-data')
  }

  await ensureDir(env.APK_STORAGE_ROOT)
  const tmpDir = path.join(env.APK_STORAGE_ROOT, '_tmp')
  await ensureDir(tmpDir)
  const tmpName = `upload-${Date.now()}-${crypto.randomUUID()}.tmp`
  const tmpPath = path.join(tmpDir, tmpName)

  const bb = Busboy({ headers: req.headers, limits: { files: 1, fileSize: env.APK_MAX_BYTES } })

  return await new Promise<UploadedApk>((resolve, reject) => {
    let resolved = false
    const sha = crypto.createHash('sha256')
    let size = 0
    let mimeType = 'application/octet-stream'
    let originalName = 'upload.apk'
    const out = fs.createWriteStream(tmpPath, { flags: 'wx' })

    const fail = async (err: Error) => {
      if (resolved) return
      resolved = true
      try {
        out.destroy()
      }
      catch { /* ignore */ }
      try {
        await fsp.rm(tmpPath, { force: true })
      }
      catch { /* ignore */ }
      reject(err)
    }

    bb.on('file', (fieldname, file, info) => {
      if (fieldname !== 'apk') {
        file.resume()
        return
      }
      originalName = info.filename || originalName
      mimeType = info.mimeType || mimeType
      file.on('data', (chunk: Buffer) => {
        size += chunk.length
        sha.update(chunk)
      })
      file.on('limit', () => {
        void fail(httpError(413, 'APK too large'))
      })
      file.on('error', fail)
      out.on('error', fail)
      file.pipe(out)
    })
    bb.on('error', fail)
    bb.on('finish', async () => {
      try {
        if (resolved) return
        await new Promise<void>((r, rr) => out.close((e) => (e ? rr(e) : r())))
        const digest = sha.digest()
        resolved = true
        resolve({ tmpPath, sha256: digest, size, mimeType, originalName })
      }
      catch (e) {
        await fail(e as Error)
      }
    })
    req.pipe(bb)
  })
}

export interface FinalizeStoredApkParams {
  tmpPath: string
  organisationId: number
  projectId: number
  versionId: number
  artifactId: number
}

export async function finalizeStoredApk(params: FinalizeStoredApkParams): Promise<string> {
  const env = getEnv()
  const rel = `${params.organisationId}/${params.projectId}/${params.versionId}/${params.artifactId}.apk`
  const dest = safeJoin(env.APK_STORAGE_ROOT, rel)
  await ensureDir(path.dirname(dest))
  await fsp.rename(params.tmpPath, dest)
  return rel
}

export async function deleteStoredApk(relPath: string): Promise<void> {
  const env = getEnv()
  const full = safeJoin(env.APK_STORAGE_ROOT, relPath)
  try {
    await fsp.rm(full, { force: true })
  }
  catch (err) {
    console.error(`Failed to delete stored APK at ${full}:`, err)
  }
}

export async function openStoredApk(relPath: string): Promise<fs.ReadStream> {
  const env = getEnv()
  const full = safeJoin(env.APK_STORAGE_ROOT, relPath)
  return fs.createReadStream(full)
}
