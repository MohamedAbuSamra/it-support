import type { EntityId, Page, SessionUser } from '@it-support/shared'
import { ValidationError } from 'sequelize'
import { assertPublisher } from '../../domain/access/index.js'
import {
  conflict,
  invalidBody,
  isForeignKeyConstraint,
  isSequelizeValidation,
  isUniqueConstraint,
  notFound,
  sequelizeValidationFields,
} from '../../infrastructure/http/index.js'
import type { CrudRepository, ListQuery } from '../../repositories/shared/index.js'
import { defaultListQuery } from '../../repositories/shared/index.js'

export interface CrudService<TEntity extends { id: EntityId }, TWrite> {
  list(query?: ListQuery): Promise<Page<TEntity>>
  get(id: EntityId): Promise<TEntity>
  create(user: SessionUser | null, input: TWrite): Promise<TEntity>
  replace(user: SessionUser | null, id: EntityId, input: TWrite): Promise<TEntity>
  remove(user: SessionUser | null, id: EntityId): Promise<void>
}

export function createCrudService<TEntity extends { id: EntityId }, TWrite>(
  repo: CrudRepository<TEntity, TWrite>,
  options: { resourceName: string },
): CrudService<TEntity, TWrite> {
  const { resourceName } = options

  async function withConstraint(work: () => Promise<TEntity>): Promise<TEntity> {
    try {
      return await work()
    } catch (error) {
      if (isUniqueConstraint(error)) conflict(resourceName)
      if (isForeignKeyConstraint(error)) invalidBody(`Related ${resourceName.toLowerCase()} record not found`)
      if (isSequelizeValidation(error) && error instanceof ValidationError) {
        invalidBody('Invalid record', sequelizeValidationFields(error))
      }
      throw error
    }
  }

  return {
    list(query: ListQuery = defaultListQuery): Promise<Page<TEntity>> {
      return repo.list(query)
    },
    async get(id: EntityId): Promise<TEntity> {
      const entity = await repo.findById(id)
      if (!entity) notFound(resourceName)
      return entity
    },
    async create(user: SessionUser | null, input: TWrite): Promise<TEntity> {
      assertPublisher(user)
      return withConstraint(() => repo.create(input))
    },
    async replace(user: SessionUser | null, id: EntityId, input: TWrite): Promise<TEntity> {
      assertPublisher(user)
      return withConstraint(async () => {
        const entity = await repo.replace(id, input)
        if (!entity) notFound(resourceName)
        return entity
      })
    },
    async remove(user: SessionUser | null, id: EntityId): Promise<void> {
      assertPublisher(user)
      if (!(await repo.remove(id))) notFound(resourceName)
    },
  }
}
