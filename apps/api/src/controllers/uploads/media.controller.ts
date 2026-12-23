import type { FastifyInstance } from 'fastify'
import { apiPaths } from '@it-support/shared'
import { resolveS3Config } from '../../infrastructure/env/index.js'
import { notFound, serviceUnavailable } from '../../infrastructure/http/index.js'
import { getObjectFromS3 } from '../../infrastructure/s3/index.js'

const mediaKeyPattern =
  /^(?:it-support|aumet-help)\/[a-z0-9]+(?:-[a-z0-9]+)*(?:\/features\/[a-z0-9]+(?:-[a-z0-9]+)*)?\/(?:image|video)\/[a-z0-9_.-]+$/i

export function isAllowedMediaKey(key: string): boolean {
  return mediaKeyPattern.test(key)
}

export async function registerMediaController(app: FastifyInstance): Promise<void> {
  app.get(`${apiPaths.media}/*`, async (request, reply) => {
    const wildcard = (request.params as { '*': string })['*'] ?? ''
    const key = decodeURIComponent(wildcard)
    if (!isAllowedMediaKey(key)) {
      notFound('Media')
    }

    const config = resolveS3Config(app.env)
    if (!config) {
      serviceUnavailable('Media storage is not configured')
    }

    const object = await getObjectFromS3(config, key)
    if (!object) notFound('Media')

    reply.header('Cache-Control', 'public, max-age=86400, immutable')
    return reply.type(object.contentType).send(object.body)
  })
}
