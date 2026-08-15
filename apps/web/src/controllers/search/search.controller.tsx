import { searchHelp } from '@/models/catalog'
import { SearchView } from '@/views/search'

export async function searchController(query: string) {
  const results = await searchHelp(query)
  return <SearchView query={query} results={results} />
}
