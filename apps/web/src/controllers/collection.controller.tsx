'use client'

import { useEffect, useState } from 'react'
import {
  featuresController,
  guidesController,
  modulesController,
  releaseNotesController,
  videosController,
} from '@/controllers/resources.controller'
import { BasePending } from '@/components/base'
import { EmptyCollectionView, type CollectionKey } from '@/views/EmptyCollectionView'
import { ResourceDetailView, ResourceListView, type ResourceListItem } from '@/views/ResourceListView'

function toListItems<T extends { id: number; slug: string; title: string }>(
  items: T[],
  description: (item: T) => string,
): ResourceListItem[] {
  return items.map((item) => ({
    id: item.id,
    slug: item.slug,
    title: item.title,
    description: description(item),
  }))
}

const collectionRoutes: Partial<
  Record<CollectionKey, { hrefPrefix: string; list: () => Promise<ResourceListItem[]> }>
> = {
  guides: {
    hrefPrefix: '/guides',
    list: async () => toListItems((await guidesController.get()).data, (item) => item.description),
  },
  videos: {
    hrefPrefix: '/videos',
    list: async () => toListItems((await videosController.get()).data, (item) => item.description),
  },
  modules: {
    hrefPrefix: '/modules',
    list: async () => toListItems((await modulesController.get()).data, (item) => item.description),
  },
  features: {
    hrefPrefix: '/features',
    list: async () => toListItems((await featuresController.get()).data, (item) => item.shortDescription),
  },
  releaseNotes: {
    hrefPrefix: '/release-notes',
    list: async () => toListItems((await releaseNotesController.get()).data, (item) => item.summary),
  },
}

export function CollectionRoute({
  collection,
  slug,
}: {
  collection: CollectionKey
  slug?: string
}) {
  const route = collectionRoutes[collection]
  const [items, setItems] = useState<ResourceListItem[] | undefined>(route ? undefined : [])

  useEffect(() => {
    const current = collectionRoutes[collection]
    if (!current) return
    let live = true
    void current.list().then((next) => {
      if (live) setItems(next)
    })
    return () => {
      live = false
    }
  }, [collection])

  if (!route) return <EmptyCollectionView collection={collection} />
  if (items === undefined) return <BasePending />
  if (slug) {
    const item = items.find((entry) => entry.slug === slug)
    if (!item) return <EmptyCollectionView collection={collection} />
    return <ResourceDetailView title={item.title} description={item.description} />
  }
  if (items.length === 0) return <EmptyCollectionView collection={collection} />
  return <ResourceListView collection={collection} items={items} hrefPrefix={route.hrefPrefix} />
}
