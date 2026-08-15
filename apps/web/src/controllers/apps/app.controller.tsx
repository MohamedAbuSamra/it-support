import { solutionsController } from '@/controllers/shared'
import { EmptyCollectionView } from '@/views/collection'
import { AppDetailView } from '@/views/apps'

export async function appController(slug: string) {
  const page = await solutionsController.get()
  const app = page.data.find((item) => item.slug === slug)
  if (!app) return <EmptyCollectionView collection="gettingStarted" />
  return <AppDetailView app={app} />
}
