import type { Solution } from '@it-support/shared'
import { getTranslations } from 'next-intl/server'
import { BaseEmptyState, BasePageHeader } from '@/components/base'
import { SolutionGrid } from './SolutionGrid'
import { PublisherAddButton } from '@/views/publisher'

export async function HomeView({ solutions }: { solutions: Solution[] }) {
  const t = await getTranslations()

  return (
    <div className="app-stack">
      <BasePageHeader title={t('home.title')} description={t('home.subtitle')} />
      <section>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            <h2 className="app-section-title">{t('home.appsTitle')}</h2>
            <p className="app-section-subtitle">{t('home.appsSubtitle')}</p>
          </div>
          <PublisherAddButton section="apps" />
        </div>
        <div className="mt-6">
          {solutions.length === 0 ? (
            <BaseEmptyState
              title={t('home.emptyTitle')}
              hint={t('home.emptyHint')}
              action={<PublisherAddButton section="apps" />}
            />
          ) : (
            <SolutionGrid solutions={solutions} />
          )}
        </div>
      </section>
    </div>
  )
}
