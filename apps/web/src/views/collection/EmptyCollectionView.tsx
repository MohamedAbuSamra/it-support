'use client'

import { useTranslations } from 'next-intl'
import { BaseButton, BaseEmptyState, BaseLink, BasePageHeader } from '@/components/base'
import { PublisherAddButton, type PublisherAddSection } from '@/views/publisher'

export type CollectionKey = 'gettingStarted' | 'guides' | 'videos' | 'releaseNotes' | 'modules' | 'features'

function addSectionFor(collection: CollectionKey): PublisherAddSection {
  if (collection === 'gettingStarted') return 'gettingStarted'
  return collection
}

export function EmptyCollectionView({
  collection,
  solutionId,
  appSlug,
}: {
  collection: CollectionKey
  solutionId?: number
  appSlug?: string
}) {
  const t = useTranslations()
  const nav = useTranslations('nav')
  const addSection = addSectionFor(collection)

  return (
    <div>
      <BasePageHeader
        title={nav(collection)}
        actions={<PublisherAddButton section={addSection} solutionId={solutionId} appSlug={appSlug} />}
      />
      <BaseEmptyState
        title={t('empty.title')}
        hint={t('empty.hint')}
        action={
          <div className="flex flex-wrap items-center justify-center gap-3">
            <PublisherAddButton section={addSection} solutionId={solutionId} appSlug={appSlug} />
            <BaseButton asChild variant="outline">
              <BaseLink href="/">{t('empty.goHome')}</BaseLink>
            </BaseButton>
          </div>
        }
      />
    </div>
  )
}
