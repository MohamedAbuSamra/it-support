import { SearchView } from '@/views/search/SearchView'

export function searchController(query: string) {
  return <SearchView query={query} />
}
