'use client'

import {
  BookOpen,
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
import { useState } from 'react'
import {
  BaseButton,
  BaseLink,
} from '@/components/base'
import { sessionController } from '@/controllers/auth'
import { useAuth } from '@/providers/auth'
import { usePathname, useRouter } from '@/i18n/navigation'
import { appGettingStartedPath } from '@/config/apps'
import { cn } from '@/utils/cn'
import { AdminLoginDialog } from '@/views/auth'
import { LogoutConfirmDialog } from '@/views/auth'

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
  const [loginOpen, setLoginOpen] = useState(false)
  const [logoutOpen, setLogoutOpen] = useState(false)

  const onLogout = async () => {
    await sessionController.delete()
    onClose()
    router.push('/')
    router.refresh()
  }

  const onLoginSuccess = async () => {
    onClose()
    router.push('/admin')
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
              const appMatch = pathname.match(/^\/apps\/([^/]+)/)
              const href =
                item.key === 'gettingStarted' && appMatch?.[1]
                  ? appGettingStartedPath(appMatch[1])
                  : item.href
              const active = item.exact
                ? pathname === href
                : pathname === href || pathname.startsWith(`${href}/`)
              return (
                <BaseLink
                  key={item.key}
                  href={href}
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

        <div className="app-staff-panel">
          <div className={cn('app-admin-card', isPublisher && 'app-admin-card-signed')}>
            <div className="app-admin-card-top">
              <div className="app-admin-card-title">
                <span
                  className={cn('app-spot-dot', isPublisher ? 'app-spot-dot-online' : 'app-spot-dot-admin')}
                  aria-hidden
                />
                <span className="truncate">{t('staff')}</span>
              </div>
              <span
                className={cn(
                  'app-spot-chip',
                  isPublisher ? 'app-spot-chip-emerald' : 'app-spot-chip-sky',
                )}
              >
                {isPublisher ? t('adminSignedIn') : t('adminChip')}
              </span>
            </div>

            <p className="app-admin-card-hint">
              {isPublisher ? t('adminSignedInHint') : t('adminLoginHint')}
            </p>

            <div className="app-admin-actions">
              {isPublisher ? (
                <>
                  <BaseLink href="/admin" onClick={onClose} className="app-admin-publish">
                    <Lock className="h-4 w-4" aria-hidden />
                    {t('publish')}
                  </BaseLink>
                  <BaseButton
                    type="button"
                    variant="ghost"
                    className="app-admin-logout"
                    onClick={() => setLogoutOpen(true)}
                  >
                    <LogOut className="h-4 w-4" aria-hidden />
                    {t('logOut')}
                  </BaseButton>
                </>
              ) : (
                <BaseButton
                  type="button"
                  className="app-admin-login"
                  onClick={() => setLoginOpen(true)}
                >
                  <Lock className="h-4 w-4" aria-hidden />
                  {t('staffSignIn')}
                </BaseButton>
              )}
            </div>
          </div>
        </div>
      </aside>

      <AdminLoginDialog
        open={loginOpen}
        onOpenChange={setLoginOpen}
        onSuccess={onLoginSuccess}
      />
      <LogoutConfirmDialog
        open={logoutOpen}
        onOpenChange={setLogoutOpen}
        onConfirm={onLogout}
      />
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
