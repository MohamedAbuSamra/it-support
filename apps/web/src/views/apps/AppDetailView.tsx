import { getLocale, getTranslations } from 'next-intl/server'
import { localizedText, type Solution } from '@aumet-help/shared'
import { BaseButton, BaseCardLink, BaseImage, BaseLink } from '@/components/base'
import { PublisherAddButton } from '@/views/publisher'
import { AppDetailActions } from './AppDetailActions'

export async function AppDetailView({
  app,
  topics,
}: {
  app: Solution
  topics: Array<{ id: number; title: string; description: string; href: string }>
}) {
  const t = await getTranslations()
  const locale = await getLocale()
  const name = localizedText(app.names, locale, app.name)

  return (
    <div className="app-stack">
      <header className="app-app-identity">
        <div className="app-app-identity-main">
          <div className="app-app-identity-logo">
            <BaseImage
              src={app.logoUrl}
              alt=""
              fallback={
                <div className="app-app-logo-mark" style={{ backgroundColor: app.accent }}>
                  {app.shortName.slice(0, 2).toUpperCase()}
                </div>
              }
            />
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
      <section>
        <h2 className="app-section-title">{t('nav.gettingStarted')}</h2>
        {topics.length === 0 ? (
          <p className="mt-3 app-muted">{t('nav.gettingStartedEmpty')}</p>
        ) : (
          <ul className="app-list mt-4">
            {topics.map((topic) => (
              <li key={topic.id}>
                <BaseCardLink href={topic.href}>
                  <h3 className="font-semibold">{topic.title}</h3>
                  <p className="mt-1 app-muted">{topic.description}</p>
                </BaseCardLink>
              </li>
            ))}
          </ul>
        )}
      </section>
      <div className="flex flex-wrap gap-3">
        <BaseButton asChild variant="outline">
          <BaseLink href="/guides">{t('nav.guides')}</BaseLink>
        </BaseButton>
      </div>
    </div>
  )
}
