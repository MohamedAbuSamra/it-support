import type { CrudClient } from '@/models/shared'
import type { EntityId, Page } from '@it-support/shared'

export function createResourceController<TEntity extends { id: EntityId }, TWrite>(
  client: CrudClient<TEntity, TWrite>,
) {
  function get(): Promise<Page<TEntity>>
  function get(id: EntityId): Promise<TEntity>
  function get(id?: EntityId): Promise<Page<TEntity> | TEntity> {
    return id ? client.get(id) : client.list()
  }

  return {
    get,
    post: (input: TWrite) => client.create(input),
    put: (id: EntityId, input: TWrite) => client.replace(id, input),
    delete: (id: EntityId) => client.remove(id),
  }
}

export type ResourceController<TEntity extends { id: EntityId }, TWrite> = ReturnType<
  typeof createResourceController<TEntity, TWrite>
>
