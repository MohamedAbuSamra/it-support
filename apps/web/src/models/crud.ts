import { resourcePath, type EntityId, type Page } from '@aumet-help/shared'
import { apiRequest } from '@/models/http'

export interface ReadableClient<TEntity extends { id: EntityId }> {
  list(page?: number, limit?: number): Promise<Page<TEntity>>
  get(id: EntityId): Promise<TEntity>
}

export interface WritableClient<TEntity extends { id: EntityId }, TWrite> {
  create(input: TWrite): Promise<TEntity>
  replace(id: EntityId, input: TWrite): Promise<TEntity>
  remove(id: EntityId): Promise<void>
}

export interface CrudClient<TEntity extends { id: EntityId }, TWrite>
  extends ReadableClient<TEntity>,
    WritableClient<TEntity, TWrite> {}

export function createCrudClient<TEntity extends { id: EntityId }, TWrite>(
  basePath: string,
): CrudClient<TEntity, TWrite> {
  return {
    list(page = 1, limit = 20): Promise<Page<TEntity>> {
      return apiRequest<Page<TEntity>>(`${basePath}?page=${page}&limit=${limit}`, {
        fallback: { data: [], meta: { page, limit, total: 0 } },
      })
    },
    get(id: EntityId): Promise<TEntity> {
      return apiRequest<TEntity>(resourcePath(basePath, id))
    },
    create(input: TWrite): Promise<TEntity> {
      return apiRequest<TEntity>(basePath, { method: 'POST', body: input })
    },
    replace(id: EntityId, input: TWrite): Promise<TEntity> {
      return apiRequest<TEntity>(resourcePath(basePath, id), { method: 'PUT', body: input })
    },
    remove(id: EntityId): Promise<void> {
      return apiRequest<void>(resourcePath(basePath, id), { method: 'DELETE' })
    },
  }
}
