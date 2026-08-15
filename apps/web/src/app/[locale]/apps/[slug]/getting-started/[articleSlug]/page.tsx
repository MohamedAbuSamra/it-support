import { appGettingStartedController } from '@/controllers/apps'
import { renderLocalized } from '@/controllers/shared'

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string; slug: string; articleSlug: string }>
}) {
  return renderLocalized(params, async () => {
    const { slug, articleSlug } = await params
    return appGettingStartedController(slug, articleSlug)
  })
}
