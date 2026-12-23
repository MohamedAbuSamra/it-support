import type { SessionUser, UploadKind, UploadResponse } from '@it-support/shared'
import { assertPublisher } from '../../domain/access/index.js'
import { createId } from '../../infrastructure/crypto/index.js'
import type { ApiEnv } from '../../infrastructure/env/index.js'
import { resolveS3Config } from '../../infrastructure/env/index.js'
import { invalidBody, serviceUnavailable } from '../../infrastructure/http/index.js'
import { publicObjectUrl, putObjectToS3 } from '../../infrastructure/s3/index.js'

const megabyte = 1024 * 1024

const maxBytesByKind: Record<UploadKind, number> = {
  image: 25 * megabyte,
  video: 100 * megabyte,
}

const allowedTypesByKind: Record<UploadKind, Record<string, string>> = {
  image: {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'image/gif': 'gif',
  },
  video: {
    'video/mp4': 'mp4',
    'video/webm': 'webm',
    'video/quicktime': 'mov',
  },
}

const extensionMimeByKind: Record<UploadKind, Record<string, string>> = {
  image: {
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    webp: 'image/webp',
    gif: 'image/gif',
  },
  video: {
    mp4: 'video/mp4',
    webm: 'video/webm',
    mov: 'video/quicktime',
  },
}

function resolveUploadMime(kind: UploadKind, mimetype: string, filename: string): string {
  if (allowedTypesByKind[kind][mimetype]) return mimetype
  const extension = filename.split('.').pop()?.toLowerCase() ?? ''
  return extensionMimeByKind[kind][extension] ?? mimetype
}

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export type UploadMediaInput = {
  kind: UploadKind
  /** Solution / app access slug — S3 prefix it-support/{appSlug}/… */
  appSlug: string
  /** Optional feature slug for later: it-support/{appSlug}/features/{featureSlug}/… */
  featureSlug?: string
  buffer: Buffer
  filename: string
  mimetype: string
}

export function buildUploadObjectKey(input: {
  kind: UploadKind
  appSlug: string
  featureSlug?: string
  extension: string
}): string {
  const mediaFolder = input.kind === 'image' ? 'image' : 'video'
  const idPrefix = input.kind === 'image' ? 'img' : 'vid'
  const fileName = `${createId(idPrefix)}.${input.extension}`
  if (input.featureSlug) {
    return `it-support/${input.appSlug}/features/${input.featureSlug}/${mediaFolder}/${fileName}`
  }
  return `it-support/${input.appSlug}/${mediaFolder}/${fileName}`
}

function requireSlug(value: string, field: 'appSlug' | 'featureSlug'): string {
  const slug = value.trim()
  if (!slug || !slugPattern.test(slug)) {
    invalidBody(`${field} must be a valid slug`, {
      [field]: ['Use lowercase letters, numbers, and hyphens only'],
    })
  }
  return slug
}

export function createUploadService(
  env: ApiEnv,
  deps: { putObject?: typeof putObjectToS3 } = {},
) {
  return {
    async uploadMedia(user: SessionUser | null, input: UploadMediaInput): Promise<UploadResponse> {
      assertPublisher(user)

      const config = resolveS3Config(env)
      if (!config) {
        serviceUnavailable(
          'Media uploads require S3_BUCKET, S3_REGION, S3_ACCESS_KEY_ID, and S3_SECRET_ACCESS_KEY',
        )
      }

      const appSlug = requireSlug(input.appSlug, 'appSlug')
      const featureSlug = input.featureSlug?.trim()
        ? requireSlug(input.featureSlug, 'featureSlug')
        : undefined

      const allowedTypes = allowedTypesByKind[input.kind]
      const mimetype = resolveUploadMime(input.kind, input.mimetype, input.filename)
      const extension = allowedTypes[mimetype]
      if (!extension) {
        invalidBody(
          input.kind === 'image'
            ? 'Only JPEG, PNG, WebP, and GIF images are allowed'
            : 'Only MP4, WebM, and MOV videos are allowed',
          { file: ['Unsupported media type'] },
        )
      }

      if (input.buffer.byteLength === 0) {
        invalidBody('Empty file', { file: ['File is empty'] })
      }

      const maxBytes = maxBytesByKind[input.kind]
      if (input.buffer.byteLength > maxBytes) {
        const maxMb = Math.round(maxBytes / megabyte)
        invalidBody('File too large', {
          file: [`Maximum size is ${maxMb} MB`],
        })
      }

      const key = buildUploadObjectKey({
        kind: input.kind,
        appSlug,
        featureSlug,
        extension,
      })

      await (deps.putObject ?? putObjectToS3)(config, {
        key,
        body: input.buffer,
        contentType: mimetype,
      })

      return {
        url: publicObjectUrl(config, key),
        key,
        contentType: mimetype,
        size: input.buffer.byteLength,
        kind: input.kind,
      }
    },
  }
}
