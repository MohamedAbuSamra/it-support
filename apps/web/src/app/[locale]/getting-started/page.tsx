import { renderCollection } from '@/controllers/page'

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  return renderCollection(params, 'gettingStarted')
}
