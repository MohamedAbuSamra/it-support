import type {
  Catalog,
  Category,
  ContentType,
  Feature,
  GettingStarted,
  Guide,
  Module,
  ReleaseNote,
  SearchResult,
  Solution,
  Video,
  EntityId,
} from '@it-support/shared'

import type { ReadableRepository } from '../../repositories/shared/index.js'

export type SearchFilter = 'all' | 'guides' | 'videos' | 'features' | 'releases'

const catalogPage = { page: 1, limit: 100 } as const

export function createCatalogService(deps: {
  solutions: ReadableRepository<Solution>
  modules: ReadableRepository<Module>
  features: ReadableRepository<Feature>
  guides: ReadableRepository<Guide>
  videos: ReadableRepository<Video>
  releaseNotes: ReadableRepository<ReleaseNote>
  gettingStarted: ReadableRepository<GettingStarted>
  categories: ReadableRepository<Category>
}) {
  async function getCatalog(): Promise<Catalog> {
    const [solutions, modules, features, guides, videos, releaseNotes, gettingStarted, categories] =
      await Promise.all([
        deps.solutions.list(catalogPage),
        deps.modules.list(catalogPage),
        deps.features.list(catalogPage),
        deps.guides.list(catalogPage),
        deps.videos.list(catalogPage),
        deps.releaseNotes.list(catalogPage),
        deps.gettingStarted.list(catalogPage),
        deps.categories.list(catalogPage),
      ])
    return {
      solutions: solutions.data,
      modules: modules.data,
      features: features.data,
      guides: guides.data,
      videos: videos.data,
      releaseNotes: releaseNotes.data,
      gettingStarted: gettingStarted.data,
      categories: categories.data,
    }
  }

  return {
    getCatalog,
    async search(query: string, filter: SearchFilter = 'all'): Promise<SearchResult[]> {
      const q = query.trim()
      if (!q) return []
      const results: SearchResult[] = []

      if ((filter === 'all' || filter === 'features') && deps.features.search) {
        for (const feature of await deps.features.search(q)) {
          push(results, 'feature', feature, feature.shortDescription, `/features/${feature.slug}`)
        }
      }
      if ((filter === 'all' || filter === 'guides') && deps.guides.search) {
        for (const guide of await deps.guides.search(q)) {
          push(results, 'guide', guide, guide.description, `/guides/${guide.slug}`)
        }
      }
      if ((filter === 'all' || filter === 'videos') && deps.videos.search) {
        for (const video of await deps.videos.search(q)) {
          push(results, 'video', video, video.description, `/videos/${video.slug}`)
        }
      }
      if ((filter === 'all' || filter === 'releases') && deps.releaseNotes.search) {
        for (const note of await deps.releaseNotes.search(q)) {
          push(results, 'release', note, note.summary, `/release-notes/${note.slug}`)
        }
      }
      if (filter === 'all' && deps.gettingStarted.search) {
        for (const article of await deps.gettingStarted.search(q)) {
          push(
            results,
            'gettingStarted',
            { id: article.id, title: article.name, slug: article.slug },
            article.solutionName,
            `/apps/${article.solutionSlug}/getting-started/${article.slug}`,
          )
        }
      }
      if (filter === 'all' && deps.modules.search) {
        for (const moduleItem of await deps.modules.search(q)) {
          push(results, 'module', moduleItem, moduleItem.description, `/modules/${moduleItem.slug}`)
        }
      }

      return results.slice(0, 50)
    },
  }
}

export type CatalogService = ReturnType<typeof createCatalogService>

function push(
  results: SearchResult[],
  type: ContentType,
  item: { id: EntityId; title: string; slug: string },
  description: string,
  href: string,
): void {
  results.push({ id: item.id, type, title: item.title, description, slug: item.slug, href })
}
