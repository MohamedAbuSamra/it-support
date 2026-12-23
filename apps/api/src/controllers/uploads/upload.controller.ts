import multipart from '@fastify/multipart'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import { apiPaths, type UploadKind } from '@it-support/shared'
import { readSessionToken } from '../../infrastructure/cookies/index.js'
import { invalidBody } from '../../infrastructure/http/index.js'

function currentUser(app: FastifyInstance, request: FastifyRequest) {
  return app.services.auth.currentUser(readSessionToken(request.cookies))
}

function fieldValue(
  fields: Record<string, { value?: unknown } | undefined>,
  name: string,
): unknown {
  return fields[name]?.value
}

function readKind(value: unknown): UploadKind {
  if (value === 'video') return 'video'
  if (value === 'image' || value === undefined || value === null || value === '') return 'image'
  invalidBody('kind must be image or video', { kind: ['Must be image or video'] })
}

function readString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

export async function registerUploadController(app: FastifyInstance): Promise<void> {
  await app.register(multipart, {
    limits: {
      files: 1,
      fileSize: 100 * 1024 * 1024,
    },
  })

  app.post(apiPaths.uploads, async (request) => {
    const file = await request.file()
    if (!file) invalidBody('Missing file', { file: ['Choose a photo or video to upload'] })

    const fields = file.fields as Record<string, { value?: unknown } | undefined>
    const query = request.query as {
      kind?: string
      appSlug?: string
      featureSlug?: string
    }

    const kind = readKind(fieldValue(fields, 'kind') ?? query.kind)
    const appSlug = readString(fieldValue(fields, 'appSlug') ?? query.appSlug)
    const featureSlug = readString(fieldValue(fields, 'featureSlug') ?? query.featureSlug)

    if (!appSlug) {
      invalidBody('appSlug is required', { appSlug: ['Set the app access slug before uploading'] })
    }

    const buffer = await file.toBuffer()
    return app.services.uploads.uploadMedia(await currentUser(app, request), {
      kind,
      appSlug,
      featureSlug: featureSlug || undefined,
      buffer,
      filename: file.filename,
      mimetype: file.mimetype,
    })
  })
}
