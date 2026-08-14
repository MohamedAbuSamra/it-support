'use client'

import { useTranslations } from 'next-intl'
import { BaseButton, BaseEmptyState, BaseLink, BasePageHeader } from '@/components/base'

export type CollectionKey = 'gettingStarted' | 'guides' | 'videos' | 'releaseNotes' | 'modules' | 'features'

export function EmptyCollectionView({ collection }: { collection: CollectionKey }) {
  const t = useTranslations()
  const nav = useTranslations('nav')

  return (
    <div>
      <BasePageHeader title={nav(collection)} />
      <BaseEmptyState
        title={t('empty.title')}
        hint={t('empty.hint')}
        action={
          <BaseButton asChild variant="outline">
            <BaseLink href="/">{t('empty.goHome')}</BaseLink>
          </BaseButton>
        }
      />
    </div>
  )
}
