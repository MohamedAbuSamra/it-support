'use client'

import {
  BaseDialog,
  BaseDialogContent,
  BaseDialogDescription,
  BaseDialogHeader,
  BaseDialogTitle,
} from '@/components/base'
import { LoginForm } from '@/views/auth/LoginForm'
import { useTranslations } from 'next-intl'

export function AdminLoginDialog({
  open,
  onOpenChange,
  onSuccess,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void | Promise<void>
}) {
  const t = useTranslations('login')

  return (
    <BaseDialog open={open} onOpenChange={onOpenChange}>
      <BaseDialogContent className="sm:max-w-md">
        <BaseDialogHeader className="sr-only">
          <BaseDialogTitle>{t('accessTitle')}</BaseDialogTitle>
          <BaseDialogDescription>{t('accessDescription')}</BaseDialogDescription>
        </BaseDialogHeader>
        <LoginForm
          onSuccess={async () => {
            onOpenChange(false)
            await onSuccess()
          }}
        />
      </BaseDialogContent>
    </BaseDialog>
  )
}
