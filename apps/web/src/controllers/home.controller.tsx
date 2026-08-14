import { solutionsController } from '@/controllers/resources.controller'
import { HomeView } from '@/views/home/HomeView'

export async function homeController() {
  const page = await solutionsController.get()
  return <HomeView solutions={page.data} />
}
