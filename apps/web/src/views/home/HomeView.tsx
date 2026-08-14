import type { Solution } from '@aumet-help/shared'
import { getTranslations } from 'next-intl/server'
import { BaseEmptyState, BasePageHeader } from '@/components/base'
import { SolutionGrid } from '@/views/home/SolutionGrid'

export async function HomeView({ solutions }: { solutions: Solution[] }) {
  const t = await getTranslations()

  return (
    <div className="app-stack">
      <BasePageHeader title={t('home.title')} description={t('home.subtitle')} />
      <section>
        <h2 className="app-section-title">{t('home.appsTitle')}</h2>
        <p className="app-section-subtitle">{t('home.appsSubtitle')}</p>
        <div className="mt-6">
          {solutions.length === 0 ? (
            <BaseEmptyState title={t('home.emptyTitle')} hint={t('home.emptyHint')} />
          ) : (
            <SolutionGrid solutions={solutions} />
          )}
        </div>
      </section>
    </div>
  )
}
