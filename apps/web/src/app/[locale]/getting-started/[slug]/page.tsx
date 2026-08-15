import { renderCollection } from '@/controllers/shared'

export default async function Page({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  return renderCollection(params, 'gettingStarted')
}
