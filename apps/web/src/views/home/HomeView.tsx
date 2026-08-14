'use client'

import { useEffect, useState } from 'react'
import type { Solution } from '@aumet-help/shared'
import { useTranslations } from 'next-intl'
import { solutionsController } from '@/controllers/resources.controller'
import { BaseButton, BaseEmptyState, BaseLink, BasePageHeader, BasePending } from '@/components/base'
import { SolutionGrid } from '@/views/home/SolutionGrid'

export function HomeView() {
  const t = useTranslations()
  const [solutions, setSolutions] = useState<Solution[] | undefined>()

  useEffect(() => {
    let live = true
    void solutionsController.get().then((page) => {
      if (live) setSolutions(page.data)
    })
    return () => {
      live = false
    }
  }, [])

  return (
    <div className="space-y-10">
      <BasePageHeader title={t('home.title')} description={t('home.subtitle')} />
      <section>
        <h2 className="text-lg font-semibold tracking-tight">{t('home.appsTitle')}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{t('home.appsSubtitle')}</p>
        <div className="mt-6">
          {solutions === undefined ? (
            <BasePending />
          ) : solutions.length === 0 ? (
            <BaseEmptyState
              title={t('home.emptyTitle')}
              hint={t('home.emptyHint')}
              action={
                <BaseButton asChild>
                  <BaseLink href="/login">{t('nav.adminLogin')}</BaseLink>
                </BaseButton>
              }
            />
          ) : (
            <SolutionGrid solutions={solutions} />
          )}
        </div>
      </section>
    </div>
  )
}
