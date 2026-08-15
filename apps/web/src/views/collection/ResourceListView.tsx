'use client'

import { useTranslations } from 'next-intl'
import { BaseCardLink, BasePageHeader } from '@/components/base'
import { EmptyCollectionView, type CollectionKey } from './EmptyCollectionView'
import { PublisherAddButton, type PublisherAddSection } from '@/views/publisher'

export interface ResourceListItem {
  id: number
  slug: string
  title: string
  description: string
  body?: string
}

function addSectionFor(collection: CollectionKey): PublisherAddSection {
  if (collection === 'gettingStarted') return 'gettingStarted'
  return collection
}

export function ResourceListView({
  collection,
  items,
  hrefPrefix,
}: {
  collection: CollectionKey
  items: ResourceListItem[]
  hrefPrefix: string
}) {
  const t = useTranslations('nav')

  if (items.length === 0) return <EmptyCollectionView collection={collection} />

  return (
    <div>
      <BasePageHeader
        title={t(collection)}
        actions={<PublisherAddButton section={addSectionFor(collection)} />}
      />
      <ul className="app-list">
        {items.map((item) => (
          <li key={item.id}>
            <BaseCardLink href={`${hrefPrefix}/${item.slug}`}>
              <h2 className="font-semibold">{item.title}</h2>
              <p className="mt-1 app-muted">{item.description}</p>
            </BaseCardLink>
          </li>
        ))}
      </ul>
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
