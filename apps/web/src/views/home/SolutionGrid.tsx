'use client'

import type { Solution } from '@aumet-help/shared'
import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { BaseLink } from '@/components/base'
import { AppCardActions } from '@/views/apps/AppCardActions'
import { resolveMediaSrc } from '@/utils/media'

function AppLogo({ app }: { app: Solution }) {
  const [failed, setFailed] = useState(false)
  const src = app.logoUrl ? resolveMediaSrc(app.logoUrl) : ''

  if (!src || failed) {
    return (
      <div className="app-app-logo-fallback" style={{ backgroundColor: app.accent }}>
        {app.shortName.slice(0, 2).toUpperCase()}
      </div>
    )
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      className="app-app-logo"
      onError={() => setFailed(true)}
    />
  )
}

export function SolutionGrid({ solutions }: { solutions: Solution[] }) {
  const t = useTranslations('nav')

  return (
    <div className="app-grid-cards">
      {solutions.map((item) => (
        <article key={item.id} className="app-app-card">
          <BaseLink
            href={`/apps/${item.slug}`}
            className="app-app-media"
            aria-label={item.name}
          >
            <AppLogo app={item} />
          </BaseLink>
          <div className="app-app-body">
            <BaseLink href={`/apps/${item.slug}`} className="app-app-content">
              <h3 className="app-app-name">{item.name}</h3>
              <span className="app-app-open">
                {t('openAppHelp')}
                <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden />
              </span>
            </BaseLink>
            <AppCardActions app={item} />
          </div>
        </article>
      ))}
    </div>
  )
}
