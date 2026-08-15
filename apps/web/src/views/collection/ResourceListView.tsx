'use client'

import { useTranslations } from 'next-intl'
import { BasePageHeader } from '@/components/base'
import { EmptyCollectionView, type CollectionKey } from './EmptyCollectionView'
import { PublisherAddButton, type PublisherAddSection } from '@/views/publisher'
import { TopicCardList } from './TopicCardList'

export interface ResourceListItem {
  id: number
  slug: string
  title: string
  description: string
  body?: string
  href?: string
  meta?: string
}

function addSectionFor(collection: CollectionKey): PublisherAddSection {
  if (collection === 'gettingStarted') return 'gettingStarted'
  return collection
}

export function ResourceListView({
  collection,
  items,
  hrefPrefix,
  solutionId,
  appSlug,
}: {
  collection: CollectionKey
  items: ResourceListItem[]
  hrefPrefix: string
  solutionId?: number
  appSlug?: string
}) {
  const t = useTranslations('nav')

  if (items.length === 0) {
    return (
      <EmptyCollectionView collection={collection} solutionId={solutionId} appSlug={appSlug} />
    )
  }

  return (
    <div>
      <BasePageHeader
        title={t(collection)}
        actions={
          <PublisherAddButton
            section={addSectionFor(collection)}
            solutionId={solutionId}
            appSlug={appSlug}
          />
        }
      />
      <TopicCardList
        items={items}
        hrefPrefix={hrefPrefix}
        deleteKind={
          collection === 'gettingStarted' || collection === 'guides' || collection === 'releaseNotes'
            ? collection
            : undefined
        }
      />
    </div>
  )
}

export function ResourceDetailView({
  title,
  description,
  body,
}: {
  title: string
  description: string
  body?: string
}) {
  return (
    <div>
      <BasePageHeader title={title} description={description} />
      {body ? <div className="app-prose-body">{body}</div> : null}
    </div>
  )
}
