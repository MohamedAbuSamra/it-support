import { apiPaths, type Catalog, type SearchResponse, type SearchResult, emptyCatalog } from '@aumet-help/shared'
import { apiRequest } from '@/models/shared'

export async function getCatalog(): Promise<Catalog> {
  return apiRequest<Catalog>(apiPaths.catalog, { fallback: emptyCatalog() })
}

export async function searchHelp(query: string): Promise<SearchResult[]> {
  const q = query.trim()
  if (!q) return []
  const payload = await apiRequest<SearchResponse>(`${apiPaths.search}?q=${encodeURIComponent(q)}`, {
    fallback: { results: [] },
  })
  return payload.results
}
