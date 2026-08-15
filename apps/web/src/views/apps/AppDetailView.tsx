import { getTranslations } from 'next-intl/server'
import type { Solution } from '@aumet-help/shared'
import { appAccessPath } from '@/config/apps'
import { BaseButton, BaseLink, BasePageHeader } from '@/components/base'
import { PublisherAddButton } from '@/views/publisher'
import { AppDetailActions } from './AppDetailActions'
import { resolveMediaSrc } from '@/utils/media'

export async function AppDetailView({ app }: { app: Solution }) {
  const t = await getTranslations()
  const logoSrc = app.logoUrl ? resolveMediaSrc(app.logoUrl) : ''

  return (
    <div className="app-stack">
      <BasePageHeader
        title={app.name}
        description={app.tagline || app.description}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <PublisherAddButton section="gettingStarted" />
            <AppDetailActions app={app} />
          </div>
        }
      />
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
        <div className="app-app-media">
          {logoSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoSrc} alt="" className="app-app-logo" />
          ) : (
            <div className="app-app-logo-fallback" style={{ backgroundColor: app.accent }}>
              {app.shortName.slice(0, 2).toUpperCase()}
            </div>
          )}
        </div>
        <div className="p-4">
          <p className="font-mono text-sm text-muted-foreground">{appAccessPath(app.slug)}</p>
          <p className="mt-1 app-muted">{app.category || 'Apps'}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-3">
        <BaseButton asChild>
          <BaseLink href="/getting-started">{t('nav.gettingStarted')}</BaseLink>
        </BaseButton>
        <BaseButton asChild variant="outline">
          <BaseLink href="/guides">{t('nav.guides')}</BaseLink>
        </BaseButton>
      </div>
    </div>
  )
}
