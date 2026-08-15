'use client'

import {
  BaseButton,
  BaseDialog,
  BaseDialogContent,
  BaseDialogDescription,
  BaseDialogHeader,
  BaseDialogTitle,
} from '@/components/base'
import { useTranslations } from 'next-intl'
import { useState } from 'react'

export function LogoutConfirmDialog({
  open,
  onOpenChange,
  onConfirm,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void | Promise<void>
}) {
  const t = useTranslations('nav')
  const [loading, setLoading] = useState(false)

  const confirm = async () => {
    setLoading(true)
    try {
      await onConfirm()
      onOpenChange(false)
    } finally {
      setLoading(false)
    }
  }

  return (
    <BaseDialog open={open} onOpenChange={onOpenChange}>
      <BaseDialogContent className="sm:max-w-sm">
        <BaseDialogHeader>
          <BaseDialogTitle>{t('logOutConfirmTitle')}</BaseDialogTitle>
          <BaseDialogDescription>{t('logOutConfirmBody')}</BaseDialogDescription>
        </BaseDialogHeader>
        <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <BaseButton
            type="button"
            variant="ghost"
            className="w-full sm:w-auto"
            disabled={loading}
            onClick={() => onOpenChange(false)}
          >
            {t('cancel')}
          </BaseButton>
          <BaseButton
            type="button"
            variant="destructive"
            className="w-full sm:w-auto"
            loading={loading}
            onClick={() => void confirm()}
          >
            {t('logOutConfirm')}
          </BaseButton>
        </div>
      </BaseDialogContent>
    </BaseDialog>
  )
}
