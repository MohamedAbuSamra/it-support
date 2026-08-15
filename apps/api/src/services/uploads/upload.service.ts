import type { SessionUser, UploadResponse } from '@aumet-help/shared'
import { assertPublisher } from '../../domain/access/index.js'
import { createId } from '../../infrastructure/crypto/index.js'
import type { ApiEnv } from '../../infrastructure/env/index.js'
import { resolveS3Config } from '../../infrastructure/env/index.js'
import { invalidBody, serviceUnavailable } from '../../infrastructure/http/index.js'
import { publicObjectUrl, putObjectToS3 } from '../../infrastructure/s3/index.js'

const maxImageBytes = 2 * 1024 * 1024

const allowedTypes: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
}

export type UploadImageInput = {
  buffer: Buffer
  filename: string
  mimetype: string
}

export function createUploadService(
  env: ApiEnv,
  deps: { putObject?: typeof putObjectToS3 } = {},
) {
  return {
    async uploadImage(user: SessionUser | null, input: UploadImageInput): Promise<UploadResponse> {
      assertPublisher(user)

      const config = resolveS3Config(env)
      if (!config) {
        serviceUnavailable(
          'Image uploads require S3_BUCKET, S3_REGION, S3_ACCESS_KEY_ID, and S3_SECRET_ACCESS_KEY',
        )
      }

      const extension = allowedTypes[input.mimetype]
      if (!extension) {
        invalidBody('Only JPEG, PNG, WebP, and GIF images are allowed', {
          file: ['Unsupported image type'],
        })
      }

      if (input.buffer.byteLength === 0) {
        invalidBody('Empty file', { file: ['File is empty'] })
      }
      if (input.buffer.byteLength > maxImageBytes) {
        invalidBody('File too large', { file: ['Maximum size is 2 MB'] })
      }

      const now = new Date()
      const year = String(now.getUTCFullYear())
      const month = String(now.getUTCMonth() + 1).padStart(2, '0')
      const key = `aumet-help/uploads/${year}/${month}/${createId('img')}.${extension}`

      await (deps.putObject ?? putObjectToS3)(config, {
        key,
        body: input.buffer,
        contentType: input.mimetype,
      })

      return {
        url: publicObjectUrl(config, key),
        key,
        contentType: input.mimetype,
        size: input.buffer.byteLength,
      }
    },
  }
}
