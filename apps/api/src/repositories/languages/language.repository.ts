import type { Language, LanguageEnabledWrite, Page } from '@it-support/shared'
import { defaultPageSize, maxPageSize } from '@it-support/shared'
import { Op } from 'sequelize'
import { Language as LanguageModel } from '../../persistence/models/index.js'
import type { ListQuery } from '../shared/crud.js'

function toEntity(row: LanguageModel): Language {
  return {
    id: row.id,
    code: row.code,
    label: row.label,
    direction: row.direction === 'rtl' ? 'rtl' : 'ltr',
    enabled: row.enabled,
    sortOrder: row.sortOrder,
  }
}

export interface LanguageRepository {
  list(query?: ListQuery): Promise<Page<Language>>
  findById(id: number): Promise<Language | null>
  countEnabled(excludeId?: number): Promise<number>
  setEnabled(id: number, enabled: boolean): Promise<Language | null>
}

export function createLanguageRepository(): LanguageRepository {
  return {
    async list(query: ListQuery = { page: 1, limit: defaultPageSize }): Promise<Page<Language>> {
      const page = Math.max(1, query.page)
      const limit = Math.min(maxPageSize, Math.max(1, query.limit))
      const offset = (page - 1) * limit
      const { rows, count } = await LanguageModel.findAndCountAll({
        order: [
          ['sortOrder', 'ASC'],
          ['code', 'ASC'],
        ],
        limit,
        offset,
      })
      return {
        data: rows.map(toEntity),
        meta: { page, limit, total: count },
      }
    },

    async findById(id: number): Promise<Language | null> {
      const row = await LanguageModel.findByPk(id)
      return row ? toEntity(row) : null
    },

    async countEnabled(excludeId?: number): Promise<number> {
      return LanguageModel.count({
        where: {
          enabled: true,
          ...(excludeId === undefined ? {} : { id: { [Op.ne]: excludeId } }),
        },
      })
    },

    async setEnabled(id: number, enabled: LanguageEnabledWrite['enabled']): Promise<Language | null> {
      const row = await LanguageModel.findByPk(id)
      if (!row) return null
      row.enabled = enabled
      await row.save()
      return toEntity(row)
    },
  }
}
