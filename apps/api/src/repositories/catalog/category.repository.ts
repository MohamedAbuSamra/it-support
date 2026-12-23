import type { Category, CategoryWrite } from '@it-support/shared'
import { Category as CategoryModel } from '../../persistence/models/index.js'
import { createSequelizeCrudRepository } from '../shared/crud.js'

export function createCategoryRepository() {
  return createSequelizeCrudRepository<CategoryModel, Category, CategoryWrite>({
    model: CategoryModel,
    order: [['name', 'ASC']],
    searchFields: ['name', 'slug', 'description'],
    toEntity: (row) => ({
      id: row.id,
      name: row.name,
      slug: row.slug,
      description: row.description,
    }),
    toValues: (input) => input,
  })
}
