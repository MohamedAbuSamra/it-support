import { getRequestConfig } from 'next-intl/server'
import { routing, type AppLocale } from '@/i18n/routing'
import ar from '../../locales/ar/common.json'
import en from '../../locales/en/common.json'
import fr from '../../locales/fr/common.json'

const catalogs: Record<AppLocale, typeof en> = { en, ar, fr }

export default getRequestConfig(async ({ requestLocale }) => {
  let locale = await requestLocale
  if (!locale || !routing.locales.includes(locale as AppLocale)) {
    locale = routing.defaultLocale
  }

  return {
    locale,
    messages: catalogs[locale as AppLocale],
  }
})
