import type { Feature, FeatureWrite } from '@aumet-help/shared'
import { invalidBody } from '../../infrastructure/http/index.js'
import { toIsoDate } from '../../infrastructure/time/index.js'
import { CatalogModule, Feature as FeatureModel } from '../../persistence/models/index.js'
import {
  deleteChildren,
  loadOutcomes,
  loadSteps,
  loadTags,
  replaceOutcomes,
  replaceSteps,
  replaceTags,
} from '../shared/content-children.js'
import { createSequelizeCrudRepository } from '../shared/crud.js'

async function toFeatures(rows: FeatureModel[]): Promise<Feature[]> {
  const ids = rows.map((row) => row.id)
  const [tags, steps, outcomes] = await Promise.all([
    loadTags('feature', ids),
    loadSteps('feature', ids),
    loadOutcomes(ids),
  ])
  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    moduleId: row.moduleId,
    solutionId: row.solutionId,
    title: row.title,
    shortDescription: row.shortDescription,
    overview: row.overview,
    outcomes: outcomes.get(row.id) ?? [],
    steps: steps.get(row.id) ?? [],
    tags: tags.get(row.id) ?? [],
    estimatedMinutes: row.estimatedMinutes,
    difficulty: row.difficulty as Feature['difficulty'],
    updatedAt: toIsoDate(row.updatedAt),
  }))
}

async function toFeature(row: FeatureModel): Promise<Feature> {
  const [entity] = await toFeatures([row])
  if (!entity) throw new Error('Failed to map feature')
  return entity
}

export function createFeatureRepository() {
  return createSequelizeCrudRepository<FeatureModel, Feature, FeatureWrite>({
    model: FeatureModel,
    order: [['title', 'ASC']],
    searchFields: ['title', 'shortDescription', 'overview', 'slug'],
    toEntity: toFeature,
    toList: toFeatures,
    toValues: (input) => ({
      slug: input.slug,
      moduleId: input.moduleId,
      title: input.title,
      shortDescription: input.shortDescription,
      overview: input.overview,
      estimatedMinutes: input.estimatedMinutes,
      difficulty: input.difficulty,
    }),
    async beforeWrite(input, transaction) {
      const catalogModule = await CatalogModule.findByPk(input.moduleId, { transaction })
      if (!catalogModule) invalidBody('Module not found')
      return { solutionId: catalogModule.solutionId }
    },
    async afterWrite(id, input, transaction) {
      await replaceTags('feature', id, input.tags, transaction)
      await replaceSteps('feature', id, input.steps, transaction)
      await replaceOutcomes(id, input.outcomes, transaction)
    },
    async beforeRemove(id, transaction) {
      await deleteChildren('feature', id, transaction)
    },
  })
}
