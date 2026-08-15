import { getLocale, getTranslations } from 'next-intl/server'
import { localizedText, type Solution } from '@aumet-help/shared'
import { BaseButton, BaseLink } from '@/components/base'
import { PublisherAddButton } from '@/views/publisher'
import { AppDetailActions } from './AppDetailActions'
import { resolveMediaSrc } from '@/utils/media'

export async function AppDetailView({ app }: { app: Solution }) {
  const t = await getTranslations()
  const locale = await getLocale()
  const logoSrc = app.logoUrl ? resolveMediaSrc(app.logoUrl) : ''
  const name = localizedText(app.names, locale, app.name)

  return (
    <div className="app-stack">
      <header className="app-app-identity">
        <div className="app-app-identity-main">
          <div className="app-app-identity-logo">
            {logoSrc ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logoSrc} alt="" />
            ) : (
              <div className="app-app-logo-mark" style={{ backgroundColor: app.accent }}>
                {app.shortName.slice(0, 2).toUpperCase()}
              </div>
            )}
          </div>
          <div className="app-app-identity-copy">
            <h1 className="app-app-identity-name">{name}</h1>
          </div>
        </div>
        <div className="app-app-identity-actions">
          <PublisherAddButton section="gettingStarted" solutionId={app.id} appSlug={app.slug} />
          <AppDetailActions app={app} />
        </div>
      </header>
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
