'use client'

import { Pencil } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import type { Guide } from '@aumet-help/shared'
import { BaseButton } from '@/components/base'
import { useAuth } from '@/providers/auth'
import { GuideFormDialog } from './GuideFormDialog'

export function GuideEditButton({ guide }: { guide: Guide }) {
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
        {t('editGuide')}
      </BaseButton>
      <GuideFormDialog
        mode="edit"
        guide={guide}
        open={open}
        onOpenChange={setOpen}
        solutionId={guide.solutionId}
      />
    </>
  )
}
