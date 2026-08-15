import {
  canonicalSolutionName,
  parseLocaleNameMap,
  type Solution,
  type SolutionWrite,
} from '@aumet-help/shared'
import { Category, Solution as SolutionModel } from '../../persistence/models/index.js'
import { createSequelizeCrudRepository } from '../shared/crud.js'

function namesFromWrite(input: SolutionWrite): Record<string, string> {
  const names = parseLocaleNameMap(input.names)
  if (Object.keys(names).length === 0 && input.name.trim()) {
    return { en: input.name.trim() }
  }
  return names
}

export function createSolutionRepository() {
  return createSequelizeCrudRepository<SolutionModel, Solution, SolutionWrite>({
    model: SolutionModel,
    order: [['name', 'ASC']],
    include: [{ model: Category, as: 'categoryRow' }],
    searchFields: ['name', 'slug', 'shortName', 'tagline', 'description'],
    toEntity: (row) => {
      const names = parseLocaleNameMap(row.names)
      return {
        id: row.id,
        name: canonicalSolutionName(names, row.name),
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
        name: canonicalSolutionName(names, input.name),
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
