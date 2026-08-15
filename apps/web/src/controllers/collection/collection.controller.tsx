import { getLocale } from 'next-intl/server'
import { localizedText, type GettingStarted } from '@aumet-help/shared'
import {
  featuresController,
  gettingStartedController,
  guidesController,
  modulesController,
  releaseNotesController,
  videosController,
} from '@/controllers/shared'
import {
  EmptyCollectionView,
  ResourceDetailView,
  ResourceListView,
  type CollectionKey,
  type ResourceListItem,
} from '@/views/collection'
import { GettingStartedDetailView } from '@/views/getting-started/GettingStartedDetailView'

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

function articleBlurb(item: GettingStarted, locale: string): string {
  const text = item.blocks.find((block) => block.kind === 'text' || block.kind === 'step')
  if (!text) return item.solutionName
  return localizedText(text.body, locale) || localizedText(text.titles, locale) || item.solutionName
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
  if (collection === 'gettingStarted') {
    const locale = await getLocale()
    const page = await gettingStartedController.get()
    if (slug) {
      const article = page.data.find((item) => item.slug === slug)
      if (!article) return <EmptyCollectionView collection={collection} />
      return <GettingStartedDetailView article={article} />
    }
    if (page.data.length === 0) return <EmptyCollectionView collection={collection} />
    return (
      <ResourceListView
        collection={collection}
        items={page.data.map((item) => ({
          id: item.id,
          slug: item.slug,
          title: localizedText(item.names, locale, item.name),
          description: articleBlurb(item, locale),
        }))}
        hrefPrefix="/getting-started"
      />
    )
  }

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
