import type {
  Category,
  CategoryWrite,
  Feature,
  FeatureWrite,
  GettingStarted,
  GettingStartedWrite,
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
import type { ApiEnv } from '../infrastructure/env/index.js'
import { createSessionRepository, createUserRepository } from '../repositories/auth/index.js'
import {
  createCategoryRepository,
  createModuleRepository,
  createSolutionRepository,
} from '../repositories/catalog/index.js'
import {
  createFeatureRepository,
  createGettingStartedRepository,
  createGuideRepository,
  createReleaseNoteRepository,
  createVideoRepository,
} from '../repositories/content/index.js'
import { createLanguageRepository } from '../repositories/languages/index.js'
import { createAuthService } from './auth/index.js'
import { createCatalogService } from './catalog/index.js'
import { createLanguageService } from './languages/index.js'
import { createCrudService } from './shared/index.js'
import { createUploadService } from './uploads/index.js'

export function createServices(env: ApiEnv) {
  const users = createUserRepository()
  const sessions = createSessionRepository()
  const solutions = createSolutionRepository()
  const modules = createModuleRepository()
  const features = createFeatureRepository()
  const videos = createVideoRepository()
  const guides = createGuideRepository()
  const releaseNotes = createReleaseNoteRepository()
  const gettingStarted = createGettingStartedRepository()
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
      gettingStarted,
      categories,
    }),
    languages: createLanguageService(languages),
    uploads: createUploadService(env),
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
    gettingStarted: createCrudService<GettingStarted, GettingStartedWrite>(gettingStarted, {
      resourceName: 'Getting started',
    }),
    categories: createCrudService<Category, CategoryWrite>(categories, {
      resourceName: 'Category',
    }),
  }
}

export type AppServices = ReturnType<typeof createServices>
