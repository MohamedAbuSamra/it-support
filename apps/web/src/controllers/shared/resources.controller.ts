import { maxPageSize } from '@aumet-help/shared'
import {
  categoriesClient,
  featuresClient,
  guidesClient,
  modulesClient,
  releaseNotesClient,
  solutionsClient,
  videosClient,
  gettingStartedClient,
} from '@/models/catalog'
import { createResourceController } from './crud.controller'

export const solutionsController = createResourceController(solutionsClient)
export const modulesController = createResourceController(modulesClient)
export const featuresController = createResourceController(featuresClient)
export const guidesController = createResourceController(guidesClient)
export const videosController = createResourceController(videosClient)
export const releaseNotesController = createResourceController(releaseNotesClient)
export const categoriesController = createResourceController(categoriesClient)
export const gettingStartedController = {
  ...createResourceController(gettingStartedClient),
  listBySolution: (solutionId: number) => gettingStartedClient.list(1, maxPageSize, { solutionId }),
}
