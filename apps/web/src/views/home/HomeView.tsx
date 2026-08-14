import type { Solution } from '@aumet-help/shared'
import { getTranslations } from 'next-intl/server'
import { BaseEmptyState, BasePageHeader } from '@/components/base'
import { SolutionGrid } from '@/views/home/SolutionGrid'

export async function HomeView({ solutions }: { solutions: Solution[] }) {
  const t = await getTranslations()

  return (
    <div className="space-y-10">
      <BasePageHeader title={t('home.title')} description={t('home.subtitle')} />
      <section>
        <h2 className="text-lg font-semibold tracking-tight">{t('home.appsTitle')}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{t('home.appsSubtitle')}</p>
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
