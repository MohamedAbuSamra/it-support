import type { Solution, SolutionWrite } from '@aumet-help/shared'
import { Category, Solution as SolutionModel } from '../../persistence/models/index.js'
import { createSequelizeCrudRepository } from '../shared/crud.js'

export function createSolutionRepository() {
  return createSequelizeCrudRepository<SolutionModel, Solution, SolutionWrite>({
    model: SolutionModel,
    order: [['name', 'ASC']],
    include: [{ model: Category, as: 'categoryRow' }],
    searchFields: ['name', 'slug', 'shortName', 'tagline', 'description'],
    toEntity: (row) => ({
      id: row.id,
      name: row.name,
      slug: row.slug,
      shortName: row.shortName,
      tagline: row.tagline,
      description: row.description,
      accent: row.accent,
      logoUrl: row.logoUrl,
      categoryId: row.categoryId,
      category: row.categoryRow?.name ?? '',
    }),
    toValues: (input) => ({
      name: input.name,
      slug: input.slug,
      shortName: input.shortName,
      tagline: input.tagline,
      description: input.description,
      accent: input.accent,
      logoUrl: input.logoUrl,
      categoryId: input.categoryId,
    }),
  })
}
