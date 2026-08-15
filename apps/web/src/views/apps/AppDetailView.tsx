import { getTranslations } from 'next-intl/server'
import type { Solution } from '@aumet-help/shared'
import { appAccessPath } from '@/config/apps'
import { BaseButton, BaseLink, BasePageHeader } from '@/components/base'
import { PublisherAddButton } from '@/views/publisher'

export async function AppDetailView({ app }: { app: Solution }) {
  const t = await getTranslations()

  return (
    <div className="app-stack">
      <BasePageHeader
        title={app.name}
        description={app.tagline || app.description}
        actions={<PublisherAddButton section="gettingStarted" />}
      />
      <div className="flex flex-wrap items-center gap-4">
        {app.logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={app.logoUrl} alt="" className="h-14 w-14 rounded-2xl object-cover" />
        ) : null}
        <div className="min-w-0">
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
