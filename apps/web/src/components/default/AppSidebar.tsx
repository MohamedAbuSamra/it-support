'use client'

import {
  BookOpen,
  ChevronDown,
  Clapperboard,
  Home,
  Lock,
  LogOut,
  Newspaper,
  Rocket,
  Sparkles,
  X,
} from 'lucide-react'
import { useTranslations } from 'next-intl'
import {
  BaseButton,
  BaseLink,
} from '@/components/base'
import { sessionController } from '@/controllers/session.controller'
import { useAuth } from '@/providers/AuthProvider'
import { usePathname, useRouter } from '@/i18n/navigation'
import { cn } from '@/utils/utils'

const coreItems = [
  { href: '/', key: 'home', icon: Home, exact: true },
  { href: '/getting-started', key: 'gettingStarted', icon: Rocket, exact: false },
  { href: '/guides', key: 'guides', icon: BookOpen, exact: false },
  { href: '/videos', key: 'videos', icon: Clapperboard, exact: false },
  { href: '/release-notes', key: 'releaseNotes', icon: Newspaper, exact: false },
] as const

export function AppSidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useTranslations('nav')
  const pathname = usePathname()
  const router = useRouter()
  const { isPublisher } = useAuth()

  const staffLinks = isPublisher
    ? [{ href: '/admin', key: 'publish' as const, muted: false }]
    : [
        { href: '/login', key: 'staffSignIn' as const, muted: false },
        { href: '/join/admin', key: 'firstAdmin' as const, muted: true },
      ]

  const onLogout = async () => {
    await sessionController.delete()
    onClose()
    router.push('/')
    router.refresh()
  }

  return (
    <>
      <div
        className={cn(
          'app-drawer-overlay',
          open ? 'app-drawer-overlay-open' : 'app-drawer-overlay-closed',
        )}
        onClick={onClose}
      />
      <aside
        className={cn('app-sidebar', open ? 'app-sidebar-open' : 'app-sidebar-closed')}
      >
        <div className="app-sidebar-header">
          <BaseLink href="/" className="app-brand-link" onClick={onClose}>
            <span className="app-brand-mark">
              <Sparkles className="h-3.5 w-3.5" />
            </span>
            <div className="min-w-0 leading-tight">
              <div className="truncate text-sm font-semibold tracking-tight">{t('home')}</div>
              <div className="truncate text-xs text-muted-foreground">{t('apps')}</div>
            </div>
          </BaseLink>
          <BaseButton variant="ghost" size="icon" className="h-8 w-8 shrink-0 lg:hidden" onClick={onClose}>
            <X className="h-4 w-4" />
          </BaseButton>
        </div>

        <nav className="app-sidebar-nav">
          <div className="app-section-label">{t('core')}</div>
          <div className="space-y-0.5">
            {coreItems.map((item) => {
              const active = item.exact
                ? pathname === item.href
                : pathname === item.href || pathname.startsWith(`${item.href}/`)
              return (
                <BaseLink
                  key={item.href}
                  href={item.href}
                  prefetch={process.env.NODE_ENV === 'production'}
                  onClick={onClose}
                  className={cn('app-nav-item', active && 'app-nav-item-active')}
                >
                  <item.icon className="app-icon" />
                  <span className="truncate">{t(item.key)}</span>
                </BaseLink>
              )
            })}
          </div>
        </nav>

        <details className="app-staff-panel">
          <summary className="app-staff-summary">
            {t('staff')}
            <ChevronDown className="h-3.5 w-3.5 opacity-70" />
          </summary>
          <div className="mt-2 space-y-0.5">
            {staffLinks.map((item) => (
              <BaseLink
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={cn(item.muted ? 'app-nav-muted' : 'app-nav-item')}
              >
                {item.muted ? null : <Lock className="app-icon" />}
                {t(item.key)}
              </BaseLink>
            ))}
            {isPublisher ? (
              <BaseButton
                type="button"
                variant="ghost"
                className="app-nav-logout"
                onClick={() => void onLogout()}
              >
                <LogOut className="app-icon" />
                {t('logOut')}
              </BaseButton>
            ) : null}
          </div>
        </details>
      </aside>
    </>
  )
}

export function MobileMenuButton({ onClick }: { onClick: () => void }) {
  return (
    <BaseButton variant="ghost" size="icon" className="shrink-0 lg:hidden" onClick={onClick} aria-label="Menu">
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M4 6h16M4 12h16M4 18h16" />
      </svg>
    </BaseButton>
  )
}
