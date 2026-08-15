import type {
  Category,
  CategoryWrite,
  Feature,
  FeatureWrite,
  Guide,
  GuideWrite,
  Module,
  ModuleWrite,
  ReleaseNote,
  ReleaseNoteWrite,
  Solution,
  SolutionWrite,
  Video,
  VideoWrite,
} from '@aumet-help/shared'
import { createCategoryRepository } from '../repositories/category.repository.js'
import { createFeatureRepository } from '../repositories/feature.repository.js'
import { createGuideRepository } from '../repositories/guide.repository.js'
import { createLanguageRepository } from '../repositories/language.repository.js'
import { createModuleRepository } from '../repositories/module.repository.js'
import { createReleaseNoteRepository } from '../repositories/release-note.repository.js'
import { createSessionRepository } from '../repositories/session.repository.js'
import { createSolutionRepository } from '../repositories/solution.repository.js'
import { createUserRepository } from '../repositories/user.repository.js'
import { createVideoRepository } from '../repositories/video.repository.js'
import { createAuthService } from './auth.service.js'
import { createCatalogService } from './catalog.service.js'
import { createCrudService } from './crud.service.js'
import { createLanguageService } from './language.service.js'

export function createServices() {
  const users = createUserRepository()
  const sessions = createSessionRepository()
  const solutions = createSolutionRepository()
  const modules = createModuleRepository()
  const features = createFeatureRepository()
  const videos = createVideoRepository()
  const guides = createGuideRepository()
  const releaseNotes = createReleaseNoteRepository()
  const categories = createCategoryRepository()
  const languages = createLanguageRepository()

  return {
    auth: createAuthService({ users, sessions }),
    catalog: createCatalogService({
      solutions,
      modules,
      features,
      guides,
      videos,
      releaseNotes,
      categories,
    }),
    languages: createLanguageService(languages),
    solutions: createCrudService<Solution, SolutionWrite>(solutions, {
      resourceName: 'Solution',
    }),
    modules: createCrudService<Module, ModuleWrite>(modules, {
      resourceName: 'Module',
    }),
    features: createCrudService<Feature, FeatureWrite>(features, {
      resourceName: 'Feature',
    }),
    guides: createCrudService<Guide, GuideWrite>(guides, {
      resourceName: 'Guide',
    }),
    videos: createCrudService<Video, VideoWrite>(videos, {
      resourceName: 'Video',
    }),
    releaseNotes: createCrudService<ReleaseNote, ReleaseNoteWrite>(releaseNotes, {
      resourceName: 'Release note',
    }),
    categories: createCrudService<Category, CategoryWrite>(categories, {
      resourceName: 'Category',
    }),
  }
}

export type AppServices = ReturnType<typeof createServices>
