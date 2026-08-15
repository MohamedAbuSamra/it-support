import { getTranslations } from 'next-intl/server'
import { BaseLink } from '@/components/base'

export async function ReleaseNotesUpcoming({
  items,
}: {
  items: Array<{ appName: string; href: string; stamp: string }>
}) {
  const t = await getTranslations('nav')
  if (items.length === 0) return null

  return (
    <section className="app-release-upcoming">
      <div>
        <h2 className="app-section-title">{t('upcomingReleases')}</h2>
        <p className="app-section-subtitle">{t('upcomingReleasesHint')}</p>
      </div>
      <ul className="app-release-upcoming-grid">
        {items.map((item) => (
          <li key={item.href}>
            <BaseLink href={item.href} className="app-release-upcoming-card">
              <span className="app-topic-title">{item.appName}</span>
              <span className="app-release-stamp">{t('releaseNotesNextHint', { date: item.stamp })}</span>
            </BaseLink>
          </li>
        ))}
      </ul>
    </section>
  )
}
