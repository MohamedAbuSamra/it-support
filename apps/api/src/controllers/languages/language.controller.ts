import type { FastifyInstance, FastifyRequest } from 'fastify'
import { z } from 'zod'
import { apiPaths } from '@it-support/shared'
import { readSessionToken } from '../../infrastructure/cookies/index.js'
import { parseSchema } from '../../infrastructure/http/index.js'
import { pageQuery } from '../../validation/schemas/index.js'

const idParams = z.object({ id: z.coerce.number().int().positive() })
const enabledBody = z.object({
  enabled: z.boolean(),
})

function currentUser(app: FastifyInstance, request: FastifyRequest) {
  return app.services.auth.currentUser(readSessionToken(request.cookies))
}

export async function registerLanguageController(app: FastifyInstance): Promise<void> {
  const service = app.services.languages

  app.get(apiPaths.languages, async (request) => service.list(parseSchema(pageQuery, request.query)))

  app.get(`${apiPaths.languages}/:id`, async (request) => {
    const { id } = parseSchema(idParams, request.params)
    return service.get(id)
  })

  app.put(`${apiPaths.languages}/:id`, async (request) => {
    const { id } = parseSchema(idParams, request.params)
    const body = parseSchema(enabledBody, request.body)
    return service.setEnabled(await currentUser(app, request), id, body)
  })
}
