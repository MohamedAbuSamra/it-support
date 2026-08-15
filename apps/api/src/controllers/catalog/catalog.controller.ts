import type { FastifyInstance } from 'fastify'
import { apiPaths } from '@aumet-help/shared'
import { parseSchema } from '../../infrastructure/http/index.js'
import { searchQuery } from '../../validation/schemas/index.js'
import type { SearchFilter } from '../../services/catalog/index.js'

/**
 * Read model: GET catalog and GET search. Mutations go through resource controllers.
 */
export async function registerCatalogController(app: FastifyInstance): Promise<void> {
  app.get(apiPaths.catalog, async () => app.services.catalog.getCatalog())

  app.get(apiPaths.search, async (request) => {
    const query = parseSchema(searchQuery, request.query)
    return {
      results: await app.services.catalog.search(query.q, query.type as SearchFilter),
    }
  })
}
