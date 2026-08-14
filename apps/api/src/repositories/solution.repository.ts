import type { Solution, SolutionWrite } from '@aumet-help/shared'
import { Category, Solution as SolutionModel } from '../persistence/models/index.js'
import { createSequelizeCrudRepository } from './crud.js'

export function createSolutionRepository() {
  return createSequelizeCrudRepository<SolutionModel, Solution, SolutionWrite>({
    model: SolutionModel,
    order: [['name', 'ASC']],
    include: [{ model: Category, as: 'categoryRow' }],
    searchFields: ['name', 'shortName', 'tagline', 'description'],
    toEntity: (row) => ({
      id: row.id,
      name: row.name,
      shortName: row.shortName,
      tagline: row.tagline,
      description: row.description,
      accent: row.accent,
      categoryId: row.categoryId,
      category: row.categoryRow?.name ?? '',
    }),
    toValues: (input) => ({
      name: input.name,
      shortName: input.shortName,
      tagline: input.tagline,
      description: input.description,
      accent: input.accent,
      categoryId: input.categoryId,
    }),
  })
}
