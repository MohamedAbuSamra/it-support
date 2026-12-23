import {
  canonicalLocaleText,
  localeTextMapFromWrite,
  parseLocaleTextMap,
  type GettingStarted,
  type GettingStartedWrite,
} from '@it-support/shared'
import { invalidBody } from '../../infrastructure/http/index.js'
import { GettingStarted as GettingStartedModel, Solution } from '../../persistence/models/index.js'
import { deleteChildren, loadBlocks, replaceBlocks } from '../shared/content-children.js'
import { createSequelizeCrudRepository } from '../shared/crud.js'

async function toArticles(rows: GettingStartedModel[]): Promise<GettingStarted[]> {
  const ids = rows.map((row) => row.id)
  const blocks = await loadBlocks('gettingStarted', ids)
  return rows.map((row) => {
    const names = parseLocaleTextMap(row.names)
    return {
      id: row.id,
      solutionId: row.solutionId,
      solutionName: row.solution?.name ?? '',
      solutionSlug: row.solution?.slug ?? '',
      name: canonicalLocaleText(names, row.name),
      names,
      slug: row.slug,
      blocks: blocks.get(row.id) ?? [],
    }
  })
}

async function toArticle(row: GettingStartedModel): Promise<GettingStarted> {
  const [entity] = await toArticles([row])
  if (!entity) throw new Error('Failed to map getting started')
  return entity
}

export function createGettingStartedRepository() {
  return createSequelizeCrudRepository<GettingStartedModel, GettingStarted, GettingStartedWrite>({
    model: GettingStartedModel,
    order: [['name', 'ASC']],
    include: [{ model: Solution, as: 'solution' }],
    searchFields: ['name', 'slug'],
    whereFromQuery: (query) =>
      query.solutionId ? { solutionId: query.solutionId } : undefined,
    toEntity: toArticle,
    toList: toArticles,
    toValues: (input) => {
      const names = localeTextMapFromWrite(input.names, input.name)
      return {
        name: canonicalLocaleText(names, input.name),
        names,
        slug: input.slug,
        solutionId: input.solutionId,
      }
    },
    async beforeWrite(input, transaction) {
      const solution = await Solution.findByPk(input.solutionId, { transaction })
      if (!solution) invalidBody('App not found', { solutionId: ['App not found'] })
      return {}
    },
    async afterWrite(id, input, transaction) {
      await replaceBlocks('gettingStarted', id, input.blocks, transaction)
    },
    async beforeRemove(id, transaction) {
      await deleteChildren('gettingStarted', id, transaction)
    },
  })
}
