import type { Language, LanguageEnabledWrite, Page, SessionUser } from '@it-support/shared'
import { assertPublisher } from '../../domain/access/index.js'
import { invalidBody, notFound } from '../../infrastructure/http/index.js'
import type { LanguageRepository } from '../../repositories/languages/index.js'
import type { ListQuery } from '../../repositories/shared/index.js'
import { defaultListQuery } from '../../repositories/shared/index.js'

export function createLanguageService(repo: LanguageRepository) {
  return {
    list(query: ListQuery = defaultListQuery): Promise<Page<Language>> {
      return repo.list(query)
    },

    async get(id: number): Promise<Language> {
      const language = await repo.findById(id)
      if (!language) notFound('Language')
      return language
    },

    async setEnabled(
      user: SessionUser | null,
      id: number,
      input: LanguageEnabledWrite,
    ): Promise<Language> {
      assertPublisher(user)
      const current = await repo.findById(id)
      if (!current) notFound('Language')

      if (current.enabled && !input.enabled) {
        const remaining = await repo.countEnabled(id)
        if (remaining < 1) {
          invalidBody('At least one language must stay enabled')
        }
      }

      const updated = await repo.setEnabled(id, input.enabled)
      if (!updated) notFound('Language')
      return updated
    },
  }
}

export type LanguageService = ReturnType<typeof createLanguageService>
