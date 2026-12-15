import crypto from 'node:crypto'
import fs from 'node:fs'
import fsp from 'node:fs/promises'
import path from 'node:path'
import Busboy from 'busboy'
import type { H3Event } from 'h3'
import { getEnv } from '../utils/env'

export interface UploadedImage {
  tmpPath: string
  sha256: Buffer
  size: number
  mimeType: string
}

export interface ParsedProjectImages {
  logo?: UploadedImage
  screenshots: UploadedImage[]
  fields: Record<string, string>
}

async function ensureDir(p: string): Promise<string | undefined> {
  return fsp.mkdir(p, { recursive: true })
}

export async function parseProjectImages(event: H3Event): Promise<ParsedProjectImages> {
  const env = getEnv()
  const req = event.node.req
  const contentType = req.headers['content-type']
  if (!contentType?.startsWith('multipart/form-data')) {
    return { screenshots: [], fields: {} }
  }

  const tmpDir = path.join(env.APK_STORAGE_ROOT, '_tmp_images')
  await ensureDir(tmpDir)

  const bb = Busboy({
    headers: req.headers,
    limits: {
      fileSize: 5 * 1024 * 1024, // 5MB max per image
    },
  })

  const results: ParsedProjectImages = { screenshots: [], fields: {} }
  const pendingFiles: Promise<void>[] = []

  return await new Promise<ParsedProjectImages>((resolve, reject) => {
    bb.on('field', (name, val) => {
      results.fields[name] = val
    })

    bb.on('file', (fieldname, file, info) => {
      if (fieldname !== 'logo' && fieldname !== 'screenshots') {
        file.resume()
        return
      }

      const tmpPath = path.join(tmpDir, `img-${Date.now()}-${crypto.randomUUID()}.tmp`)
      const out = fs.createWriteStream(tmpPath)
      const sha = crypto.createHash('sha256')
      let size = 0

      const filePromise = new Promise<void>((fResolve, fReject) => {
        file.pipe(out)
        file.on('data', (chunk: Buffer) => {
          size += chunk.length
          sha.update(chunk)
        })
        file.on('end', () => {
          out.end()
        })
        out.on('finish', () => {
          const img: UploadedImage = {
            tmpPath,
            sha256: sha.digest(),
            size,
            mimeType: info.mimeType,
          }
          if (fieldname === 'logo') {
            results.logo = img
          }
          else {
            results.screenshots.push(img)
          }
          fResolve()
        })
        file.on('error', fReject)
        out.on('error', fReject)
      })

      pendingFiles.push(filePromise)
    })

    bb.on('error', reject)
    bb.on('finish', async () => {
      try {
        await Promise.all(pendingFiles)
        resolve(results)
      }
      catch (e) {
        reject(e)
      }
    })

    req.pipe(bb)
  })
}

export async function cleanupImages(images: UploadedImage[]): Promise<void> {
  for (const img of images) {
    try {
      await fsp.rm(img.tmpPath, { force: true })
    }
    catch { /* ignore */ }
  }
}
