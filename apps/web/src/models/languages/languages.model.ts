import {
  apiPaths,
  resourcePath,
  type Language,
  type LanguageEnabledWrite,
  type Page,
} from '@aumet-help/shared'
import { apiRequest } from '@/models/shared'
import { localeDirection, localeLabels, routing, type AppLocale } from '@/i18n/routing'
import { sessionStore, storageKey } from '@/storage'

const enabledLanguagesKey = storageKey('languages', 'enabled')

export const languagesClient = {
  list(page = 1, limit = 100): Promise<Page<Language>> {
    return apiRequest<Page<Language>>(`${apiPaths.languages}?page=${page}&limit=${limit}`, {
      fallback: { data: [], meta: { page, limit, total: 0 } },
    })
  },

  setEnabled(id: number, input: LanguageEnabledWrite): Promise<Language> {
    return apiRequest<Language>(resourcePath(apiPaths.languages, id), {
      method: 'PUT',
      body: input,
    })
  },
}

function isLanguage(value: unknown): value is Language {
  if (!value || typeof value !== 'object') return false
  const item = value as Partial<Language>
  return (
    typeof item.id === 'number' &&
    typeof item.code === 'string' &&
    typeof item.label === 'string' &&
    (item.direction === 'ltr' || item.direction === 'rtl') &&
    typeof item.enabled === 'boolean' &&
    typeof item.sortOrder === 'number'
  )
}

function isLanguageList(value: unknown): value is Language[] {
  return Array.isArray(value) && value.length > 0 && value.every(isLanguage)
}

export function enabledUiLanguages(items: Language[]): Language[] {
  const known = new Set<string>(routing.locales)
  const enabled = items
    .filter((item) => item.enabled && known.has(item.code))
    .sort((a, b) => a.sortOrder - b.sortOrder)

  if (enabled.length > 0) return enabled

  return routing.locales.map((code, index) => ({
    id: index + 1,
    code,
    label: localeLabels[code as AppLocale],
    direction: localeDirection[code as AppLocale],
    enabled: true,
    sortOrder: index + 1,
  }))
}

export function rememberEnabledLanguages(languages: Language[]): void {
  sessionStore.set(enabledLanguagesKey, languages)
}

/** UI locales that are known to next-intl and currently enabled in the DB. */
export async function listEnabledLanguages(): Promise<Language[]> {
  return sessionStore.remember(enabledLanguagesKey, isLanguageList, async () => {
    const page = await languagesClient.list()
    return enabledUiLanguages(page.data)
  })
}
