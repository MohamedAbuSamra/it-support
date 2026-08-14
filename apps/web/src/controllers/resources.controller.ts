import {
  categoriesClient,
  featuresClient,
  guidesClient,
  modulesClient,
  releaseNotesClient,
  solutionsClient,
  videosClient,
} from '@/models/resources'
import { createResourceController } from '@/controllers/crud.controller'

export const solutionsController = createResourceController(solutionsClient)
export const modulesController = createResourceController(modulesClient)
export const featuresController = createResourceController(featuresClient)
export const guidesController = createResourceController(guidesClient)
export const videosController = createResourceController(videosClient)
export const releaseNotesController = createResourceController(releaseNotesClient)
export const categoriesController = createResourceController(categoriesClient)
