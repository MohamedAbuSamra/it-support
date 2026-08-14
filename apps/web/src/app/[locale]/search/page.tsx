import { renderLocalized } from '@/controllers/page'
import { searchController } from '@/controllers/search.controller'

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
