'use client'

import { Globe, Search } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { useState, type FormEvent } from 'react'
import {
  BaseInput,
  BaseSelect,
  BaseSelectContent,
  BaseSelectItem,
  BaseSelectTrigger,
  BaseSelectValue,
} from '@/components/base'
import { AppBrand } from '@/components/default/AppBrand'
import { MobileMenuButton } from '@/components/default/AppSidebar'
import { ThemeToggle } from '@/components/default/ThemeToggle'
import { usePathname, useRouter } from '@/i18n/navigation'
import type { AppLocale } from '@/i18n/routing'
import { useLanguages } from '@/providers/languages'

export function AppNavbar({ onMenuClick }: { onMenuClick: () => void }) {
  const t = useTranslations('nav')
  const locale = useLocale() as AppLocale
  const pathname = usePathname()
  const router = useRouter()
  const { languages } = useLanguages()
  const [query, setQuery] = useState('')

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    const q = query.trim()
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : '/search')
  }

  const onLocaleChange = (next: string) => {
    router.replace(pathname, { locale: next as AppLocale })
  }

  return (
    <header className="app-navbar">
      <MobileMenuButton onClick={onMenuClick} />
      <AppBrand compact className="app-navbar-brand" />
      <form onSubmit={onSubmit} className="app-search-form">
        <Search className="app-search-icon" aria-hidden />
        <BaseInput
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('searchPlaceholder')}
          className="app-search-input"
          aria-label={t('searchPlaceholder')}
        />
      </form>
      <div className="app-navbar-actions">
        <ThemeToggle />
        {languages.length > 1 ? (
          <BaseSelect value={locale} onValueChange={onLocaleChange}>
            <BaseSelectTrigger className="app-locale-trigger" aria-label={t('language')}>
              <Globe className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
              <BaseSelectValue className="max-sm:sr-only min-w-0 flex-1 truncate text-start" />
            </BaseSelectTrigger>
            <BaseSelectContent align="end">
              {languages.map((item) => (
                <BaseSelectItem key={item.code} value={item.code}>
                  {item.label}
                </BaseSelectItem>
              ))}
            </BaseSelectContent>
          </BaseSelect>
        ) : null}
      </div>
    </header>
  )
}
