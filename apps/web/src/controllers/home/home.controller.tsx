import { solutionsController } from '@/controllers/shared'
import { HomeView } from '@/views/home'

export async function homeController() {
  const page = await solutionsController.get()
  return <HomeView solutions={page.data} />
}
