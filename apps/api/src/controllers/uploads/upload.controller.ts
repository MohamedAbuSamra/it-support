import multipart from '@fastify/multipart'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import { apiPaths } from '@aumet-help/shared'
import { readSessionToken } from '../../infrastructure/cookies/index.js'
import { invalidBody } from '../../infrastructure/http/index.js'

function currentUser(app: FastifyInstance, request: FastifyRequest) {
  return app.services.auth.currentUser(readSessionToken(request.cookies))
}

export async function registerUploadController(app: FastifyInstance): Promise<void> {
  await app.register(multipart, {
    limits: {
      files: 1,
      fileSize: 2 * 1024 * 1024,
    },
  })

  app.post(apiPaths.uploads, async (request) => {
    const file = await request.file()
    if (!file) invalidBody('Missing file', { file: ['Choose an image to upload'] })

    const buffer = await file.toBuffer()
    return app.services.uploads.uploadImage(await currentUser(app, request), {
      buffer,
      filename: file.filename,
      mimetype: file.mimetype,
    })
  })
}
