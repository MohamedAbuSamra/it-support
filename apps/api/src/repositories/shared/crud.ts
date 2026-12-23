import type {
  Attributes,
  CreationAttributes,
  Includeable,
  Model,
  ModelStatic,
  Order,
  Transaction,
  WhereOptions,
} from 'sequelize'
import { Op } from 'sequelize'
import type { EntityId, Page, PageMeta } from '@it-support/shared'
import { defaultPageSize } from '@it-support/shared'
import { withTransaction } from '../../persistence/shared/transaction.js'

export interface ListQuery {
  page: number
  limit: number
  solutionId?: number
}

export const defaultListQuery: ListQuery = { page: 1, limit: defaultPageSize }

export interface ReadableRepository<TEntity extends { id: EntityId }> {
  list(query?: ListQuery): Promise<Page<TEntity>>
  findById(id: EntityId): Promise<TEntity | undefined>
  search?(query: string): Promise<TEntity[]>
}

export interface WritableRepository<TEntity extends { id: EntityId }, TWrite> {
  create(input: TWrite): Promise<TEntity>
  replace(id: EntityId, input: TWrite): Promise<TEntity | undefined>
  remove(id: EntityId): Promise<boolean>
}

export interface CrudRepository<TEntity extends { id: EntityId }, TWrite>
  extends ReadableRepository<TEntity>,
    WritableRepository<TEntity, TWrite> {}

function toMeta(query: ListQuery, total: number): PageMeta {
  return { page: query.page, limit: query.limit, total }
}

export function createSequelizeCrudRepository<
  TModel extends Model,
  TEntity extends { id: EntityId },
  TWrite,
>(config: {
  model: ModelStatic<TModel>
  toEntity: (row: TModel) => TEntity | Promise<TEntity>
  toList?: (rows: TModel[]) => Promise<TEntity[]>
  toValues: (input: TWrite) => Partial<Attributes<TModel>>
  order?: Order
  include?: Includeable[]
  afterWrite?: (id: EntityId, input: TWrite, transaction: Transaction) => Promise<void>
  beforeWrite?: (
    input: TWrite,
    transaction: Transaction,
  ) => Promise<Partial<Attributes<TModel>>>
  beforeRemove?: (id: EntityId, transaction: Transaction) => Promise<void>
  searchFields?: string[]
  whereFromQuery?: (query: ListQuery) => WhereOptions | undefined
}): CrudRepository<TEntity, TWrite> {
  async function load(row: TModel | null): Promise<TEntity | undefined> {
    if (!row) return undefined
    return config.toEntity(row)
  }

  return {
    async list(query: ListQuery = defaultListQuery): Promise<Page<TEntity>> {
      const { rows, count } = await config.model.findAndCountAll({
        where: config.whereFromQuery?.(query),
        limit: query.limit,
        offset: (query.page - 1) * query.limit,
        order: config.order,
        include: config.include,
        distinct: true,
      })
      const data = config.toList
        ? await config.toList(rows)
        : await Promise.all(rows.map((row) => config.toEntity(row)))
      return {
        data,
        meta: toMeta(query, count),
      }
    },
    async findById(id: EntityId): Promise<TEntity | undefined> {
      const row = await config.model.findByPk(id, { include: config.include })
      return load(row)
    },
    async create(input: TWrite): Promise<TEntity> {
      const id = await withTransaction(async (transaction) => {
        const extra = config.beforeWrite ? await config.beforeWrite(input, transaction) : {}
        const row = await config.model.create(
          { ...config.toValues(input), ...extra } as unknown as CreationAttributes<TModel>,
          { transaction },
        )
        const createdId = Number(row.get('id'))
        if (config.afterWrite) await config.afterWrite(createdId, input, transaction)
        return createdId
      })
      const created = await config.model.findByPk(id, { include: config.include })
      if (!created) throw new Error(`Failed to read ${id} after insert`)
      return config.toEntity(created)
    },
    async replace(id: EntityId, input: TWrite): Promise<TEntity | undefined> {
      const existing = await config.model.findByPk(id)
      if (!existing) return undefined
      await withTransaction(async (transaction) => {
        const extra = config.beforeWrite ? await config.beforeWrite(input, transaction) : {}
        await existing.update({ ...config.toValues(input), ...extra }, { transaction })
        if (config.afterWrite) await config.afterWrite(id, input, transaction)
      })
      const updated = await config.model.findByPk(id, { include: config.include })
      return load(updated)
    },
    async remove(id: EntityId): Promise<boolean> {
      return withTransaction(async (transaction) => {
        if (config.beforeRemove) await config.beforeRemove(id, transaction)
        const count = await config.model.destroy({
          where: { id } as unknown as WhereOptions<Attributes<TModel>>,
          transaction,
        })
        return count > 0
      })
    },
    async search(query: string): Promise<TEntity[]> {
      const fields = config.searchFields
      if (!fields || fields.length === 0) return []
      const term = `%${query.replace(/[%_]/g, '')}%`
      const rows = await config.model.findAll({
        where: {
          [Op.or]: fields.map((field) => ({ [field]: { [Op.iLike]: term } })),
        } as WhereOptions<Attributes<TModel>>,
        include: config.include,
        limit: 50,
      })
      return config.toList
        ? config.toList(rows)
        : Promise.all(rows.map((row) => config.toEntity(row)))
    },
  }
}
