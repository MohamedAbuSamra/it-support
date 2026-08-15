import type { Module, ModuleWrite } from '@aumet-help/shared'
import { CatalogModule } from '../../persistence/models/index.js'
import { createSequelizeCrudRepository } from '../shared/crud.js'

export function createModuleRepository() {
  return createSequelizeCrudRepository<CatalogModule, Module, ModuleWrite>({
    model: CatalogModule,
    order: [['sortOrder', 'ASC']],
    searchFields: ['title', 'description', 'slug'],
    whereFromQuery: (query) =>
      query.solutionId ? { solutionId: query.solutionId } : undefined,
    toEntity: (row) => ({
      id: row.id,
      slug: row.slug,
      title: row.title,
      description: row.description,
      icon: row.icon,
      color: row.color,
      solutionId: row.solutionId,
      order: row.sortOrder,
    }),
    toValues: (input) => ({
      slug: input.slug,
      title: input.title,
      description: input.description,
      icon: input.icon,
      color: input.color,
      solutionId: input.solutionId,
      sortOrder: input.order,
    }),
  })
}
