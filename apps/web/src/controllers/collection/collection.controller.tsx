import { getLocale } from 'next-intl/server'
import { localizedText } from '@aumet-help/shared'
import { redirect } from '@/i18n/navigation'
import { appGettingStartedPath } from '@/config/apps'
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
import { GuideDetailView } from '@/views/guides/GuideDetailView'
import { gettingStartedBlurb } from './getting-started-copy'
import { guideBlurb } from './guide-copy'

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
    list: async () => {
      const locale = await getLocale()
      return toListItems(
        (await guidesController.list()).data,
        (item) => guideBlurb(item, locale),
      )
    },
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
      redirect({ href: appGettingStartedPath(article.solutionSlug, article.slug), locale })
      return null
    }
    if (page.data.length === 0) return <EmptyCollectionView collection={collection} />
    return (
      <ResourceListView
        collection={collection}
        items={page.data.map((item) => ({
          id: item.id,
          slug: item.slug,
          title: localizedText(item.names, locale, item.name),
          description: gettingStartedBlurb(item, locale),
          href: appGettingStartedPath(item.solutionSlug, item.slug),
        }))}
        hrefPrefix="/getting-started"
      />
    )
  }

  const route = collectionRoutes[collection]
  if (!route) return <EmptyCollectionView collection={collection} />
  if (collection === 'guides' && slug) {
    const page = await guidesController.list()
    const guide = page.data.find((item) => item.slug === slug)
    if (!guide) return <EmptyCollectionView collection={collection} />
    return <GuideDetailView guide={guide} />
  }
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
