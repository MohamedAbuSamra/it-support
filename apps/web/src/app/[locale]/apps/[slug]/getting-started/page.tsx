import { appGettingStartedController } from '@/controllers/apps'
import { renderLocalized } from '@/controllers/shared'

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  return renderLocalized(params, async () => {
    const { slug } = await params
    return appGettingStartedController(slug)
  })
}
