import { getLocale, getTranslations } from 'next-intl/server'
import { localizedText } from '@aumet-help/shared'
import { redirect } from '@/i18n/navigation'
import { appGettingStartedPath } from '@/config/apps'
import {
  featuresController,
  gettingStartedController,
  guidesController,
  modulesController,
  releaseNotesController,
  solutionsController,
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
import { ReleaseNoteDetailView } from '@/views/release-notes/ReleaseNoteDetailView'
import { ReleaseNotesUpcoming } from '@/views/release-notes/ReleaseNotesUpcoming'
import { gettingStartedBlurb } from './getting-started-copy'
import { guideBlurb } from './guide-copy'
import { formatReleaseStamp, latestNextReleaseAt, releaseNoteBlurb } from './release-note-copy'

function toListItems<T extends { id: number; slug: string; title: string }>(
  items: T[],
  description: (item: T) => string,
  extra?: {
    body?: (item: T) => string | undefined
    meta?: (item: T) => string | undefined
  },
): ResourceListItem[] {
  return items.map((item) => ({
    id: item.id,
    slug: item.slug,
    title: item.title,
    description: description(item),
    body: extra?.body?.(item),
    meta: extra?.meta?.(item),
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
        { body: (item) => item.overview },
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

  if (collection === 'releaseNotes') {
    const locale = await getLocale()
    const t = await getTranslations('nav')
    const [notesPage, solutionsPage] = await Promise.all([
      releaseNotesController.list(),
      solutionsController.get(),
    ])
    const notes = notesPage.data
    if (slug) {
      const note = notes.find((item) => item.slug === slug)
      if (!note) return <EmptyCollectionView collection={collection} />
      return <ReleaseNoteDetailView note={note} />
    }
    if (notes.length === 0) return <EmptyCollectionView collection={collection} />
    const upcoming = solutionsPage.data
      .map((app) => {
        const nextAt = latestNextReleaseAt(
          notes.filter((note) => note.solutionId === app.id),
        )
        if (!nextAt) return null
        return {
          appName: localizedText(app.names, locale, app.name),
          href: `/apps/${app.slug}`,
          stamp: formatReleaseStamp(nextAt, locale),
        }
      })
      .filter((item): item is { appName: string; href: string; stamp: string } => item !== null)
    return (
      <div className="app-stack">
        <ReleaseNotesUpcoming items={upcoming} />
        <ResourceListView
          collection={collection}
          hrefPrefix="/release-notes"
          items={notes.map((item) => ({
            id: item.id,
            slug: item.slug,
            title: item.title,
            description: releaseNoteBlurb(item, locale),
            meta: [
              t('releasedAt', { date: formatReleaseStamp(item.publishedAt, locale) }),
              item.nextReleaseAt
                ? t('nextReleaseAt', { date: formatReleaseStamp(item.nextReleaseAt, locale) })
                : '',
            ]
              .filter(Boolean)
              .join(' · '),
          }))}
        />
      </div>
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
