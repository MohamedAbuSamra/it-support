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
export const modulesController = {
  ...createResourceController(modulesClient),
  listBySolution: (solutionId: number) => modulesClient.list(1, maxPageSize, { solutionId }),
}
export const featuresController = createResourceController(featuresClient)
export const guidesController = {
  ...createResourceController(guidesClient),
  list: (filters?: { solutionId?: number }) => guidesClient.list(1, maxPageSize, filters),
  listBySolution: (solutionId: number) => guidesClient.list(1, maxPageSize, { solutionId }),
}
export const videosController = createResourceController(videosClient)
export const releaseNotesController = {
  ...createResourceController(releaseNotesClient),
  list: (filters?: { solutionId?: number }) => releaseNotesClient.list(1, maxPageSize, filters),
  listBySolution: (solutionId: number) => releaseNotesClient.list(1, maxPageSize, { solutionId }),
}
export const categoriesController = createResourceController(categoriesClient)
export const gettingStartedController = {
  ...createResourceController(gettingStartedClient),
  listBySolution: (solutionId: number) => gettingStartedClient.list(1, maxPageSize, { solutionId }),
}
