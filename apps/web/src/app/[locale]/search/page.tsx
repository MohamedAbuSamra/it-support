import { renderLocalized } from '@/controllers/shared'
import { searchController } from '@/controllers/search'

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ q?: string }>
}) {
  const query = (await searchParams).q ?? ''
  return renderLocalized(params, () => searchController(query))
}
