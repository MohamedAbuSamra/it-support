import {
  featuresController,
  guidesController,
  modulesController,
  releaseNotesController,
  videosController,
} from '@/controllers/resources.controller'
import { EmptyCollectionView, type CollectionKey } from '@/views/EmptyCollectionView'
import { ResourceDetailView, ResourceListView, type ResourceListItem } from '@/views/ResourceListView'

function toListItems<T extends { id: number; slug: string; title: string }>(
  items: T[],
  description: (item: T) => string,
  body?: (item: T) => string | undefined,
): ResourceListItem[] {
  return items.map((item) => ({
    id: item.id,
    slug: item.slug,
    title: item.title,
    description: description(item),
    body: body?.(item),
  }))
}

const collectionRoutes: Partial<
  Record<CollectionKey, { hrefPrefix: string; list: () => Promise<ResourceListItem[]> }>
> = {
  guides: {
    hrefPrefix: '/guides',
    list: async () =>
      toListItems(
        (await guidesController.get()).data,
        (item) => item.description,
        (item) => item.content,
      ),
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
    list: async () =>
      toListItems(
        (await featuresController.get()).data,
        (item) => item.shortDescription,
        (item) => item.overview,
      ),
  },
  releaseNotes: {
    hrefPrefix: '/release-notes',
    list: async () =>
      toListItems(
        (await releaseNotesController.get()).data,
        (item) => item.summary,
        (item) => item.body,
      ),
  },
}

export async function CollectionRoute({
  collection,
  slug,
}: {
  collection: CollectionKey
  slug?: string
}) {
  const route = collectionRoutes[collection]
  if (!route) return <EmptyCollectionView collection={collection} />
  const items = await route.list()
  if (slug) {
    const item = items.find((entry) => entry.slug === slug)
    if (!item) return <EmptyCollectionView collection={collection} />
    return (
      <ResourceDetailView title={item.title} description={item.description} body={item.body} />
    )
  }
  if (items.length === 0) return <EmptyCollectionView collection={collection} />
  return <ResourceListView collection={collection} items={items} hrefPrefix={route.hrefPrefix} />
}
