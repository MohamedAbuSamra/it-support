import type { FastifyInstance, FastifyRequest } from 'fastify'
import { z, type ZodType } from 'zod'
import { resourcePath, type EntityId } from '@it-support/shared'
import { readSessionToken } from '../../infrastructure/cookies/index.js'
import { parseSchema } from '../../infrastructure/http/index.js'
import type { CrudService } from '../../services/shared/index.js'
import { pageQuery } from '../../validation/schemas/index.js'

const idParams = z.object({ id: z.coerce.number().int().positive() })

function currentUser(app: FastifyInstance, request: FastifyRequest) {
  return app.services.auth.currentUser(readSessionToken(request.cookies))
}

function readId(request: FastifyRequest): EntityId {
  return parseSchema(idParams, request.params).id
}

export function registerCrudController<TEntity extends { id: EntityId }, TWrite>(
  app: FastifyInstance,
  config: {
    basePath: string
    bodySchema: ZodType<TWrite>
    service: CrudService<TEntity, TWrite>
  },
): void {
  const { basePath, bodySchema, service } = config

  app.get(basePath, async (request) => service.list(parseSchema(pageQuery, request.query)))

  app.get(`${basePath}/:id`, async (request) => service.get(readId(request)))

  app.post(basePath, async (request, reply) => {
    const body = parseSchema(bodySchema, request.body)
    const entity = await service.create(await currentUser(app, request), body)
    return reply.code(201).header('location', resourcePath(basePath, entity.id)).send(entity)
  })

  app.put(`${basePath}/:id`, async (request) => {
    const body = parseSchema(bodySchema, request.body)
    return service.replace(await currentUser(app, request), readId(request), body)
  })

  app.delete(`${basePath}/:id`, async (request, reply) => {
    await service.remove(await currentUser(app, request), readId(request))
    return reply.code(204).send()
  })
}
