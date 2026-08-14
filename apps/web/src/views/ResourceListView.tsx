'use client'

import { useTranslations } from 'next-intl'
import { BaseLink, BasePageHeader } from '@/components/base'
import { EmptyCollectionView, type CollectionKey } from '@/views/EmptyCollectionView'

export interface ResourceListItem {
  id: number
  slug: string
  title: string
  description: string
  body?: string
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
      <BasePageHeader title={t(collection)} />
      <ul className="space-y-3">
        {items.map((item) => (
          <li key={item.id}>
            <BaseLink
              href={`${hrefPrefix}/${item.slug}`}
              className="block rounded-2xl border border-border bg-card p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-lift"
            >
              <h2 className="font-semibold">{item.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{item.description}</p>
            </BaseLink>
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
      {body ? <div className="max-w-3xl whitespace-pre-wrap text-base leading-7 text-foreground">{body}</div> : null}
    </div>
  )
}
