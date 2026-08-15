import type { Guide, GuideWrite } from '@aumet-help/shared'
import { invalidBody } from '../../infrastructure/http/index.js'
import { toIsoDate } from '../../infrastructure/time/index.js'
import { CatalogModule, Guide as GuideModel } from '../../persistence/models/index.js'
import {
  deleteChildren,
  loadBlocks,
  loadSteps,
  loadTags,
  replaceBlocks,
  replaceSteps,
  replaceTags,
} from '../shared/content-children.js'
import { createSequelizeCrudRepository } from '../shared/crud.js'

async function toGuides(rows: GuideModel[]): Promise<Guide[]> {
  const ids = rows.map((row) => row.id)
  const [tags, steps, blocks] = await Promise.all([
    loadTags('guide', ids),
    loadSteps('guide', ids),
    loadBlocks('guide', ids),
  ])
  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    moduleId: row.moduleId,
    solutionId: row.solutionId,
    title: row.title,
    description: row.description,
    content: row.content,
    steps: steps.get(row.id) ?? [],
    tags: tags.get(row.id) ?? [],
    blocks: blocks.get(row.id) ?? [],
    estimatedMinutes: row.estimatedMinutes,
    difficulty: row.difficulty as Guide['difficulty'],
    updatedAt: toIsoDate(row.updatedAt),
  }))
}

async function toGuide(row: GuideModel): Promise<Guide> {
  const [entity] = await toGuides([row])
  if (!entity) throw new Error('Failed to map guide')
  return entity
}

export function createGuideRepository() {
  return createSequelizeCrudRepository<GuideModel, Guide, GuideWrite>({
    model: GuideModel,
    order: [['title', 'ASC']],
    searchFields: ['title', 'description', 'content', 'slug'],
    whereFromQuery: (query) =>
      query.solutionId ? { solutionId: query.solutionId } : undefined,
    toEntity: toGuide,
    toList: toGuides,
    toValues: (input) => ({
      slug: input.slug,
      moduleId: input.moduleId,
      title: input.title,
      description: input.description,
      content: input.content,
      estimatedMinutes: input.estimatedMinutes,
      difficulty: input.difficulty,
    }),
    async beforeWrite(input, transaction) {
      const catalogModule = await CatalogModule.findByPk(input.moduleId, { transaction })
      if (!catalogModule) invalidBody('Module not found')
      return { solutionId: catalogModule.solutionId }
    },
    async afterWrite(id, input, transaction) {
      await replaceTags('guide', id, input.tags, transaction)
      await replaceSteps('guide', id, input.steps, transaction)
      if (input.blocks) await replaceBlocks('guide', id, input.blocks, transaction)
    },
    async beforeRemove(id, transaction) {
      await deleteChildren('guide', id, transaction)
    },
  })
}
