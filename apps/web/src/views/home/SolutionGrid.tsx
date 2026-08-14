'use client'

import type { Solution } from '@aumet-help/shared'
import { useTranslations } from 'next-intl'
import { BaseBadge, BaseCard, BaseCardDescription, BaseCardHeader, BaseCardTitle, BaseLink } from '@/components/base'

export function SolutionGrid({ solutions }: { solutions: Solution[] }) {
  const t = useTranslations('nav')

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {solutions.map((item) => (
        <BaseLink key={item.id} href="/getting-started" className="block">
          <BaseCard className="h-full hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-lift">
            <BaseCardHeader>
              <div className="mb-3 flex items-start justify-between gap-2">
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-sm font-semibold text-white"
                  style={{ backgroundColor: item.accent }}
                >
                  {item.shortName.slice(0, 2).toUpperCase()}
                </div>
                <BaseBadge variant="secondary">{item.category}</BaseBadge>
              </div>
              <BaseCardTitle>{item.name}</BaseCardTitle>
              <p className="text-sm font-medium" style={{ color: item.accent }}>
                {item.tagline}
              </p>
              <BaseCardDescription>{item.description}</BaseCardDescription>
              <span className="pt-2 text-sm font-medium text-primary">{t('openDocs')}</span>
            </BaseCardHeader>
          </BaseCard>
        </BaseLink>
      ))}
    </div>
  )
}
