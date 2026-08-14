'use client'

import { useEffect, useState } from 'react'
import type { SearchResult } from '@aumet-help/shared'
import { useTranslations } from 'next-intl'
import { searchHelp } from '@/models/catalog.model'
import { BaseBadge, BaseEmptyState, BaseLink, BasePageHeader, BasePending } from '@/components/base'

export function SearchView({ query }: { query: string }) {
  const t = useTranslations()
  const [results, setResults] = useState<SearchResult[] | undefined>(query ? undefined : [])

  useEffect(() => {
    let live = true
    void searchHelp(query).then((next) => {
      if (live) setResults(next)
    })
    return () => {
      live = false
    }
  }, [query])

  return (
    <div>
      <BasePageHeader title={t('nav.search')} description={query || undefined} />
      {results === undefined ? (
        <BasePending />
      ) : results.length === 0 ? (
        <BaseEmptyState title={t('empty.title')} hint={t('empty.hint')} />
      ) : (
        <ul className="space-y-3">
          {results.map((result) => (
            <li key={result.id}>
              <BaseLink href={result.href} className="block rounded-2xl border border-border bg-card p-4 hover:shadow-lift">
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
