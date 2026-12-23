import {
  canonicalLocaleText,
  localeTextMapFromWrite,
  parseLocaleTextMap,
  type Solution,
  type SolutionWrite,
} from '@it-support/shared'
import { Category, Solution as SolutionModel } from '../../persistence/models/index.js'
import { createSequelizeCrudRepository } from '../shared/crud.js'

function namesFromWrite(input: SolutionWrite): Record<string, string> {
  return localeTextMapFromWrite(input.names, input.name)
}

export function createSolutionRepository() {
  return createSequelizeCrudRepository<SolutionModel, Solution, SolutionWrite>({
    model: SolutionModel,
    order: [['name', 'ASC']],
    include: [{ model: Category, as: 'categoryRow' }],
    searchFields: ['name', 'slug', 'shortName', 'tagline', 'description'],
    toEntity: (row) => {
      const names = parseLocaleTextMap(row.names)
      return {
        id: row.id,
        name: canonicalLocaleText(names, row.name),
        names,
        slug: row.slug,
        shortName: row.shortName,
        tagline: row.tagline,
        description: row.description,
        accent: row.accent,
        logoUrl: row.logoUrl,
        categoryId: row.categoryId,
        category: row.categoryRow?.name ?? '',
      }
    },
    toValues: (input) => {
      const names = namesFromWrite(input)
      return {
        name: canonicalLocaleText(names, input.name),
        names,
        slug: input.slug,
        shortName: input.shortName,
        tagline: input.tagline,
        description: input.description,
        accent: input.accent,
        logoUrl: input.logoUrl,
        categoryId: input.categoryId,
      }
    },
  })
}
