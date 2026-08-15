import {
  apiPaths,
  resourcePath,
  type Language,
  type LanguageEnabledWrite,
  type Page,
} from '@aumet-help/shared'
import { apiRequest } from '@/models/shared'
import { localeDirection, localeLabels, routing, type AppLocale } from '@/i18n/routing'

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

/** UI locales that are known to next-intl and currently enabled in the DB. */
export async function listEnabledLanguages(): Promise<Language[]> {
  const page = await languagesClient.list()
  const known = new Set<string>(routing.locales)
  const enabled = page.data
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
