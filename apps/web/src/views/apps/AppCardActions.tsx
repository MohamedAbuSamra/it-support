'use client'

import { Pencil } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import type { Solution } from '@aumet-help/shared'
import { BaseButton } from '@/components/base'
import { useAuth } from '@/providers/auth'
import { AppFormDialog } from './AppFormDialog'
import { DeleteAppButton } from './DeleteAppButton'

/** Manage row inside an app card — Edit + Delete, publishers only. */
export function AppCardActions({ app }: { app: Solution }) {
  const { isPublisher } = useAuth()
  const t = useTranslations('nav')
  const [editOpen, setEditOpen] = useState(false)

  if (!isPublisher) return null

  return (
    <>
      <div className="app-app-manage">
        <BaseButton
          type="button"
          size="sm"
          variant="outline"
          className="app-app-manage-btn"
          onClick={() => setEditOpen(true)}
        >
          <Pencil className="h-3.5 w-3.5" aria-hidden />
          {t('editApp')}
        </BaseButton>
        <DeleteAppButton app={app} variant="footer" />
      </div>
      <AppFormDialog mode="edit" app={app} open={editOpen} onOpenChange={setEditOpen} />
    </>
  )
}

export function AppEditButton({ app }: { app: Solution }) {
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
        {t('editApp')}
      </BaseButton>
      <AppFormDialog mode="edit" app={app} open={open} onOpenChange={setOpen} />
    </>
  )
}
