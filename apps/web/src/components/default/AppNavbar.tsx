'use client'

import { Globe, LogOut, Search } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { useState, type FormEvent } from 'react'
import {
  BaseAvatar,
  BaseAvatarFallback,
  BaseButton,
  BaseDropdownMenu,
  BaseDropdownMenuContent,
  BaseDropdownMenuItem,
  BaseDropdownMenuLabel,
  BaseDropdownMenuSeparator,
  BaseDropdownMenuTrigger,
  BaseInput,
  BaseLink,
  BaseSelect,
  BaseSelectContent,
  BaseSelectItem,
  BaseSelectTrigger,
  BaseSelectValue,
} from '@/components/base'
import { sessionController } from '@/controllers/session.controller'
import { MobileMenuButton } from '@/components/default/AppSidebar'
import { usePathname, useRouter } from '@/i18n/navigation'
import { localeLabels, routing, type AppLocale } from '@/i18n/routing'
import { useAuth } from '@/providers/AuthProvider'

export function AppNavbar({ onMenuClick }: { onMenuClick: () => void }) {
  const t = useTranslations('nav')
  const locale = useLocale() as AppLocale
  const pathname = usePathname()
  const router = useRouter()
  const { isAdmin } = useAuth()
  const [query, setQuery] = useState('')

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    const q = query.trim()
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : '/search')
  }

  const onLocaleChange = (next: string) => {
    router.replace(pathname, { locale: next as AppLocale })
  }

  const onLogout = async () => {
    await sessionController.delete()
    router.push('/')
    router.refresh()
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-card/90 px-4 backdrop-blur md:px-6">
      <MobileMenuButton onClick={onMenuClick} />
      <form onSubmit={onSubmit} className="relative mx-auto w-full max-w-xl flex-1">
        <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <BaseInput
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('searchPlaceholder')}
          className="h-10 ps-9"
        />
      </form>
      <BaseSelect value={locale} onValueChange={onLocaleChange}>
        <BaseSelectTrigger className="hidden h-10 w-[140px] sm:flex" aria-label={t('language')}>
          <Globe className="me-1 h-4 w-4 text-muted-foreground" />
          <BaseSelectValue />
        </BaseSelectTrigger>
        <BaseSelectContent>
          {routing.locales.map((value) => (
            <BaseSelectItem key={value} value={value}>
              {localeLabels[value]}
            </BaseSelectItem>
          ))}
        </BaseSelectContent>
      </BaseSelect>
      <BaseDropdownMenu>
        <BaseDropdownMenuTrigger asChild>
          <BaseButton variant="ghost" size="icon">
            <BaseAvatar className="h-8 w-8">
              <BaseAvatarFallback>{isAdmin ? 'AD' : 'GU'}</BaseAvatarFallback>
            </BaseAvatar>
          </BaseButton>
        </BaseDropdownMenuTrigger>
        <BaseDropdownMenuContent align="end" className="w-48">
          <BaseDropdownMenuLabel>{isAdmin ? t('admin') : t('adminLogin')}</BaseDropdownMenuLabel>
          <BaseDropdownMenuSeparator />
          {[
            { href: '/', label: t('home') },
            { href: isAdmin ? '/admin' : '/login', label: isAdmin ? t('admin') : t('adminLogin') },
          ].map((item) => (
            <BaseDropdownMenuItem key={item.href} asChild>
              <BaseLink href={item.href}>{item.label}</BaseLink>
            </BaseDropdownMenuItem>
          ))}
          {isAdmin ? (
            <BaseDropdownMenuItem onClick={() => void onLogout()}>
              <LogOut className="me-2 h-4 w-4" />
              {t('logOut')}
            </BaseDropdownMenuItem>
          ) : null}
        </BaseDropdownMenuContent>
      </BaseDropdownMenu>
    </header>
  )
}
