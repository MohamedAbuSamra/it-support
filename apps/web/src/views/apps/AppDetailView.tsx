import { getLocale, getTranslations } from 'next-intl/server'
import { localizedText, type Solution } from '@it-support/shared'
import { BaseImage } from '@/components/base'
import { PublisherAddButton } from '@/views/publisher'
import { TopicCardList } from '@/views/collection/TopicCardList'
import { AppDetailActions } from './AppDetailActions'

type AppTopic = {
  id: number
  slug: string
  title: string
  description: string
  href: string
  meta?: string
}

export async function AppDetailView({
  app,
  topics,
  guides,
  releaseNotes,
  nextReleaseStamp,
}: {
  app: Solution
  topics: AppTopic[]
  guides: AppTopic[]
  releaseNotes: AppTopic[]
  nextReleaseStamp: string
}) {
  const t = await getTranslations()
  const locale = await getLocale()
  const name = localizedText(app.names, locale, app.name)
  const sections = [
    {
      key: 'gettingStarted',
      title: t('nav.gettingStarted'),
      hint: t('nav.gettingStartedSectionHint'),
      empty: t('nav.gettingStartedEmpty'),
      addSection: 'gettingStarted' as const,
      items: topics,
    },
    {
      key: 'guides',
      title: t('nav.guides'),
      hint: t('nav.guidesSectionHint'),
      empty: t('nav.guidesEmpty'),
      addSection: 'guides' as const,
      items: guides,
    },
    {
      key: 'releaseNotes',
      title: t('nav.releaseNotes'),
      hint: nextReleaseStamp
        ? t('nav.releaseNotesNextHint', { date: nextReleaseStamp })
        : t('nav.releaseNotesSectionHint'),
      empty: t('nav.releaseNotesEmpty'),
      addSection: 'releaseNotes' as const,
      items: releaseNotes,
    },
  ]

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
          <AppDetailActions app={app} />
        </div>
      </header>
      {sections.map((section) => (
        <section key={section.key} className="app-content-section">
          <div className="app-content-section-head">
            <div className="min-w-0">
              <h2 className="app-section-title">{section.title}</h2>
              <p className="app-section-subtitle">{section.hint}</p>
            </div>
            <PublisherAddButton
              section={section.addSection}
              solutionId={app.id}
              appSlug={app.slug}
            />
          </div>
          {section.items.length === 0 ? (
            <p className="app-topic-empty app-muted">{section.empty}</p>
          ) : (
            <TopicCardList items={section.items} deleteKind={section.addSection} />
          )}
        </section>
      ))}
    </div>
  )
}
