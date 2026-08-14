import { searchHelp } from '@/models/catalog.model'
import { SearchView } from '@/views/search/SearchView'

export async function searchController(query: string) {
  const results = await searchHelp(query)
  return <SearchView query={query} results={results} />
}
