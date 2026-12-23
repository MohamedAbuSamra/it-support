import {
  apiPaths,
  type Category,
  type CategoryWrite,
  type Feature,
  type FeatureWrite,
  type Guide,
  type GuideWrite,
  type Module,
  type ModuleWrite,
  type ReleaseNote,
  type ReleaseNoteWrite,
  type Solution,
  type SolutionWrite,
  type Video,
  type VideoWrite,
  type GettingStarted,
  type GettingStartedWrite,
} from '@it-support/shared'
import { createCrudClient } from '@/models/shared'

export const solutionsClient = createCrudClient<Solution, SolutionWrite>(apiPaths.solutions)
export const modulesClient = createCrudClient<Module, ModuleWrite>(apiPaths.modules)
export const featuresClient = createCrudClient<Feature, FeatureWrite>(apiPaths.features)
export const guidesClient = createCrudClient<Guide, GuideWrite>(apiPaths.guides)
export const videosClient = createCrudClient<Video, VideoWrite>(apiPaths.videos)
export const releaseNotesClient = createCrudClient<ReleaseNote, ReleaseNoteWrite>(apiPaths.releaseNotes)
export const categoriesClient = createCrudClient<Category, CategoryWrite>(apiPaths.categories)
export const gettingStartedClient = createCrudClient<GettingStarted, GettingStartedWrite>(
  apiPaths.gettingStarted,
)
