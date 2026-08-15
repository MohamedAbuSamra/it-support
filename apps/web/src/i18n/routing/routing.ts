import { defineRouting } from 'next-intl/routing'

export const routing = defineRouting({
  locales: ['en', 'ar', 'fr'],
  defaultLocale: 'en',
  localePrefix: 'always',
})

export type AppLocale = (typeof routing.locales)[number]

export const localeDirection: Record<AppLocale, 'ltr' | 'rtl'> = {
  en: 'ltr',
  ar: 'rtl',
  fr: 'ltr',
}

export const localeLabels: Record<AppLocale, string> = {
  en: 'English',
  ar: 'العربية',
  fr: 'Français',
}

/** Public pathname for a locale: `/en/`, `/ar/guides/`. */
export function localeHref(locale: string, path = '/'): string {
  const normalized = !path || path === '/' ? '/' : path.startsWith('/') ? path : `/${path}`
  const prefixed = normalized === '/' ? `/${locale}` : `/${locale}${normalized}`
  return prefixed.endsWith('/') ? prefixed : `${prefixed}/`
}

