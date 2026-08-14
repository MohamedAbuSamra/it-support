import type { SearchResult } from '@aumet-help/shared'
import { getTranslations } from 'next-intl/server'
import { BaseBadge, BaseEmptyState, BaseLink, BasePageHeader } from '@/components/base'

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
              <BaseLink href={result.href} className="block rounded-2xl border border-border bg-card p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-lift">
                <BaseBadge variant="secondary">{result.type}</BaseBadge>
                <h2 className="mt-2 font-semibold">{result.title}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{result.description}</p>
              </BaseLink>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
