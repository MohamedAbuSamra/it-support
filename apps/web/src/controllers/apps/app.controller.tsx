import { getLocale } from 'next-intl/server'
import { localizedText, type GettingStarted, type Solution } from '@it-support/shared'
import { EmptyCollectionView, ResourceListView } from '@/views/collection'
import { AppDetailView } from '@/views/apps'
import { GettingStartedDetailView } from '@/views/getting-started/GettingStartedDetailView'
import { appGettingStartedPath } from '@/config/apps'
import {
  gettingStartedController,
  guidesController,
  releaseNotesController,
  solutionsController,
} from '@/controllers/shared'
import { formatReleaseStamp, gettingStartedBlurb, guideBlurb, latestNextReleaseAt, releaseNoteBlurb } from '@/controllers/collection'

async function loadApp(slug: string): Promise<Solution | undefined> {
  const page = await solutionsController.get()
  return page.data.find((item) => item.slug === slug)
}

function toTopic(item: GettingStarted, locale: string, appSlug: string) {
  return {
    id: item.id,
    slug: item.slug,
    title: localizedText(item.names, locale, item.name),
    description: gettingStartedBlurb(item, locale),
    href: appGettingStartedPath(appSlug, item.slug),
  }
}

export async function appController(slug: string) {
  const locale = await getLocale()
  const app = await loadApp(slug)
  if (!app) return <EmptyCollectionView collection="gettingStarted" />
  const [articles, guides, notes] = await Promise.all([
    gettingStartedController.listBySolution(app.id),
    guidesController.listBySolution(app.id),
    releaseNotesController.listBySolution(app.id),
  ])
  const nextReleaseAt = latestNextReleaseAt(notes.data)
  return (
    <AppDetailView
      app={app}
      nextReleaseStamp={formatReleaseStamp(nextReleaseAt, locale)}
      topics={articles.data.map((item) => toTopic(item, locale, app.slug))}
      guides={guides.data.map((item) => ({
        id: item.id,
        slug: item.slug,
        title: item.title,
        description: guideBlurb(item, locale),
        href: `/guides/${item.slug}`,
      }))}
      releaseNotes={notes.data.map((item) => ({
        id: item.id,
        slug: item.slug,
        title: item.title,
        description: releaseNoteBlurb(item, locale),
        href: `/release-notes/${item.slug}`,
        meta: formatReleaseStamp(item.publishedAt, locale),
      }))}
    />
  )
}

export async function appGettingStartedController(slug: string, articleSlug?: string) {
  const locale = await getLocale()
  const app = await loadApp(slug)
  if (!app) return <EmptyCollectionView collection="gettingStarted" />
  const page = await gettingStartedController.listBySolution(app.id)
  if (articleSlug) {
    const article = page.data.find((item) => item.slug === articleSlug)
    if (!article) {
      return <EmptyCollectionView collection="gettingStarted" solutionId={app.id} appSlug={app.slug} />
    }
    return <GettingStartedDetailView article={article} />
  }
  return (
    <ResourceListView
      collection="gettingStarted"
      hrefPrefix={appGettingStartedPath(app.slug)}
      solutionId={app.id}
      appSlug={app.slug}
      items={page.data.map((item) => toTopic(item, locale, app.slug))}
    />
  )
}
