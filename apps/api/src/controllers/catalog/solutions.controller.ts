import type { FastifyInstance } from 'fastify'
import { apiPaths } from '@aumet-help/shared'
import { registerCrudController } from '../shared/index.js'
import {
  categoryBody,
  featureBody,
  gettingStartedBody,
  guideBody,
  moduleBody,
  releaseNoteBody,
  solutionBody,
  videoBody,
} from '../../validation/schemas/index.js'

export async function registerSolutionController(app: FastifyInstance): Promise<void> {
  registerCrudController(app, {
    basePath: apiPaths.solutions,
    bodySchema: solutionBody,
    service: app.services.solutions,
  })
}

export async function registerModuleController(app: FastifyInstance): Promise<void> {
  registerCrudController(app, {
    basePath: apiPaths.modules,
    bodySchema: moduleBody,
    service: app.services.modules,
  })
}

export async function registerFeatureController(app: FastifyInstance): Promise<void> {
  registerCrudController(app, {
    basePath: apiPaths.features,
    bodySchema: featureBody,
    service: app.services.features,
  })
}

export async function registerGuideController(app: FastifyInstance): Promise<void> {
  registerCrudController(app, {
    basePath: apiPaths.guides,
    bodySchema: guideBody,
    service: app.services.guides,
  })
}

export async function registerVideoController(app: FastifyInstance): Promise<void> {
  registerCrudController(app, {
    basePath: apiPaths.videos,
    bodySchema: videoBody,
    service: app.services.videos,
  })
}

export async function registerReleaseNoteController(app: FastifyInstance): Promise<void> {
  registerCrudController(app, {
    basePath: apiPaths.releaseNotes,
    bodySchema: releaseNoteBody,
    service: app.services.releaseNotes,
  })
}

export async function registerGettingStartedController(app: FastifyInstance): Promise<void> {
  registerCrudController(app, {
    basePath: apiPaths.gettingStarted,
    bodySchema: gettingStartedBody,
    service: app.services.gettingStarted,
  })
}

export async function registerCategoryController(app: FastifyInstance): Promise<void> {
  registerCrudController(app, {
    basePath: apiPaths.categories,
    bodySchema: categoryBody,
    service: app.services.categories,
  })
}
