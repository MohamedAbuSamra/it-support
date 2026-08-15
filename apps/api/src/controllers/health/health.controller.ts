import type { FastifyInstance } from 'fastify'
import { getSequelize } from '../../persistence/sequelize.js'

export async function registerHealthController(app: FastifyInstance): Promise<void> {
  app.get('/health', async (request, reply) => {
    try {
      await getSequelize().authenticate()
      return { ok: true, database: 'up' }
    } catch (error) {
      request.log.error({ err: error }, 'Health check database failed')
      return reply.code(503).send({ ok: false, database: 'down' })
    }
  })
}
