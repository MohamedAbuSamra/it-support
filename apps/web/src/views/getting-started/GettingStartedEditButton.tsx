'use client'

import { Pencil } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import type { GettingStarted } from '@aumet-help/shared'
import { BaseButton } from '@/components/base'
import { useAuth } from '@/providers/auth'
import { GettingStartedFormDialog } from './GettingStartedFormDialog'

export function GettingStartedEditButton({ article }: { article: GettingStarted }) {
  const { isPublisher } = useAuth()
  const t = useTranslations('nav')
  const [open, setOpen] = useState(false)

  if (!isPublisher) return null

  return (
    <>
      <BaseButton
        type="button"
        size="sm"
        variant="outline"
        className="shrink-0 gap-1.5"
        onClick={() => setOpen(true)}
      >
        <Pencil className="h-4 w-4" aria-hidden />
        {t('editGettingStarted')}
      </BaseButton>
      <GettingStartedFormDialog
        mode="edit"
        article={article}
        open={open}
        onOpenChange={setOpen}
        solutionId={article.solutionId}
        appSlug={article.solutionSlug}
      />
    </>
  )
}
