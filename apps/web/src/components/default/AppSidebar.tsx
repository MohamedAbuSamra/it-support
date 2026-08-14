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
          'fixed inset-0 z-40 bg-slate-900/30 transition-opacity lg:hidden',
          open ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
        onClick={onClose}
      />
      <aside
        className={cn(
          'fixed inset-y-0 start-0 z-50 flex w-[min(17.5rem,90vw)] flex-col border-e border-sidebar-border bg-sidebar pt-[env(safe-area-inset-top)] transition-transform lg:static lg:w-64 lg:translate-x-0 lg:pt-0',
          open ? 'translate-x-0' : '-translate-x-full rtl:translate-x-full lg:rtl:translate-x-0',
        )}
      >
        <div className="flex h-14 items-center justify-between gap-2 border-b border-sidebar-border px-4">
          <BaseLink href="/" className="flex min-w-0 items-center gap-2.5" onClick={onClose}>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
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

        <nav className="flex-1 overflow-y-auto px-2 py-3">
          <div className="px-2 pb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {t('core')}
          </div>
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
                  className={cn(
                    'flex cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm font-medium text-foreground transition-colors duration-200 hover:bg-muted',
                    active && 'bg-sidebar-active text-sidebar-active-fg',
                  )}
                >
                  <item.icon className="h-4 w-4 shrink-0 opacity-70" />
                  <span className="truncate">{t(item.key)}</span>
                </BaseLink>
              )
            })}
          </div>
        </nav>

        <details className="border-t border-sidebar-border p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-semibold uppercase tracking-wider text-muted-foreground transition-colors duration-200 hover:text-foreground">
            {t('staff')}
            <ChevronDown className="h-3.5 w-3.5 opacity-70" />
          </summary>
          <div className="mt-2 space-y-0.5">
            {staffLinks.map((item) => (
              <BaseLink
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={cn(
                  'flex cursor-pointer items-center gap-2 rounded-xl px-2.5 transition-colors duration-200 hover:bg-muted',
                  item.muted
                    ? 'py-1.5 text-xs text-muted-foreground'
                    : 'py-2 text-sm font-medium text-foreground',
                )}
              >
                {item.muted ? null : <Lock className="h-4 w-4 opacity-70" />}
                {t(item.key)}
              </BaseLink>
            ))}
            {isPublisher ? (
              <BaseButton
                type="button"
                variant="ghost"
                className="h-auto w-full justify-start gap-2 rounded-xl px-2.5 py-2 text-sm font-medium"
                onClick={() => void onLogout()}
              >
                <LogOut className="h-4 w-4 opacity-70" />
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
