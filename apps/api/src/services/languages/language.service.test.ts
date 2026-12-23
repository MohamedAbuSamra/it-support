import { describe, expect, it, vi } from 'vitest'
import { HttpError } from '../../infrastructure/http/index.js'
import type { LanguageRepository } from '../../repositories/languages/index.js'
import { createLanguageService } from './language.service.js'

const publisher = {
  id: 1,
  name: 'Samra',
  email: 'samra@example.com',
  role: 'content' as const,
}

function language(overrides: Partial<{ id: number; enabled: boolean }> = {}) {
  return {
    id: overrides.id ?? 2,
    code: 'ar',
    label: 'العربية',
    direction: 'rtl' as const,
    enabled: overrides.enabled ?? true,
    sortOrder: 2,
  }
}

describe('createLanguageService', () => {
  it('refuses to disable the last enabled language', async () => {
    const repo = {
      list: vi.fn(),
      findById: vi.fn().mockResolvedValue(language({ id: 1, enabled: true })),
      countEnabled: vi.fn().mockResolvedValue(0),
      setEnabled: vi.fn(),
    } satisfies LanguageRepository
    const languages = createLanguageService(repo)

    await expect(languages.setEnabled(publisher, 1, { enabled: false })).rejects.toMatchObject({
      statusCode: 400,
      code: 'invalid_body',
    } satisfies Partial<HttpError>)
    expect(repo.setEnabled).not.toHaveBeenCalled()
  })

  it('lets a publisher disable a language when another stays on', async () => {
    const repo = {
      list: vi.fn(),
      findById: vi.fn().mockResolvedValue(language({ enabled: true })),
      countEnabled: vi.fn().mockResolvedValue(1),
      setEnabled: vi.fn().mockResolvedValue(language({ enabled: false })),
    } satisfies LanguageRepository
    const languages = createLanguageService(repo)

    await expect(languages.setEnabled(publisher, 2, { enabled: false })).resolves.toEqual(
      language({ enabled: false }),
    )
    expect(repo.setEnabled).toHaveBeenCalledWith(2, false)
  })
})
