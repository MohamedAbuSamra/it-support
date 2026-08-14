import type { SearchResult } from '@aumet-help/shared'
import { getTranslations } from 'next-intl/server'
import { BaseBadge, BaseCardLink, BaseEmptyState, BasePageHeader } from '@/components/base'

export async function SearchView({ query, results }: { query: string; results: SearchResult[] }) {
  const t = await getTranslations()

  return (
    <div>
      <BasePageHeader title={t('nav.search')} description={query || undefined} />
      {results.length === 0 ? (
        <BaseEmptyState title={t('empty.title')} hint={t('empty.hint')} />
      ) : (
        <ul className="space-y-3">
          {results.map((result) => (
            <li key={`${result.type}-${result.id}`}>
              <BaseCardLink href={result.href}>
                <BaseBadge variant="secondary">{result.type}</BaseBadge>
                <h2 className="mt-2 font-semibold">{result.title}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{result.description}</p>
              </BaseCardLink>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
