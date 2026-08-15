'use client'

import type { Solution } from '@aumet-help/shared'
import { useTranslations } from 'next-intl'
import { appAccessPath } from '@/config/apps'
import {
  BaseBadge,
  BaseCard,
  BaseCardDescription,
  BaseCardHeader,
  BaseCardTitle,
  BaseLink,
} from '@/components/base'

export function SolutionGrid({ solutions }: { solutions: Solution[] }) {
  const t = useTranslations('nav')

  return (
    <div className="app-grid-cards">
      {solutions.map((item) => (
        <BaseLink key={item.id} href={`/apps/${item.slug}`} className="block">
          <BaseCard className="app-card-hover h-full">
            <BaseCardHeader>
              <div className="mb-3 flex items-start justify-between gap-2">
                {item.logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.logoUrl}
                    alt=""
                    className="h-10 w-10 rounded-xl object-cover"
                  />
                ) : (
                  <div className="app-chip" style={{ backgroundColor: item.accent }}>
                    {item.shortName.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <BaseBadge variant="secondary">{item.category || 'Apps'}</BaseBadge>
              </div>
              <BaseCardTitle>{item.name}</BaseCardTitle>
              <p className="mt-1 font-mono text-xs text-muted-foreground">{appAccessPath(item.slug)}</p>
              <BaseCardDescription>{item.tagline || item.description}</BaseCardDescription>
              <span className="pt-2 text-sm font-medium text-primary">{t('openDocs')}</span>
            </BaseCardHeader>
          </BaseCard>
        </BaseLink>
      ))}
    </div>
  )
}
